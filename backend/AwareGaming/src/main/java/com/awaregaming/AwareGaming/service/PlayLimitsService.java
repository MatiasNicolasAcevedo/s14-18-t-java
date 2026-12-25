package com.awaregaming.AwareGaming.service;

import com.awaregaming.AwareGaming.dto.LimitsRequest;
import com.awaregaming.AwareGaming.dto.LimitsResponse;
import com.awaregaming.AwareGaming.exceptions.ApiException;
import com.awaregaming.AwareGaming.model.Play;
import com.awaregaming.AwareGaming.model.PlayLimits;
import com.awaregaming.AwareGaming.model.User;
import com.awaregaming.AwareGaming.repository.IPlayLimitsRepository;
import com.awaregaming.AwareGaming.repository.IPlayRepository;
import com.awaregaming.AwareGaming.repository.IUserRepository;
import com.awaregaming.AwareGaming.service.PlaySessions.Session;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.ZoneId;
import java.util.List;
import java.util.Optional;

/** Límites, pausas y sesiones: docs/specs/conscious-play.md. */
@Service
@RequiredArgsConstructor
public class PlayLimitsService {

    static final ZoneId ZONE = ZoneId.of("America/Argentina/Buenos_Aires");
    /** Alcanza para la sesión más larga permitida (120 minutos) y su descanso. */
    private static final Duration LONGEST_SESSION = Duration.ofHours(3);

    private final IPlayLimitsRepository limitsRepository;
    private final IPlayRepository playRepository;
    private final IUserRepository userRepository;
    private final Clock clock;

    @Transactional(readOnly = true)
    public LimitsResponse get(int userId) {
        return describe(userId, limitsOf(userId), clock.instant());
    }

    @Transactional
    public LimitsResponse change(int userId, LimitsRequest request) {
        PlayLimits limits = lock(userId);
        Instant now = clock.instant();
        if (request.dailyLoss() != null) {
            limits.getDailyLoss().change(request.dailyLoss(), now);
        }
        if (request.maxBet() != null) {
            limits.getMaxBet().change(request.maxBet(), now);
        }
        if (request.sessionMinutes() != null) {
            limits.getSessionMinutes().change(request.sessionMinutes(), now);
        }
        return describe(userId, limitsRepository.save(limits), now);
    }

    /** Una pausa se puede alargar, nunca acortar. */
    @Transactional
    public LimitsResponse takeBreak(int userId, int days) {
        PlayLimits limits = lock(userId);
        Instant now = clock.instant();
        Instant until = now.plus(Duration.ofDays(days));
        if (limits.isOnBreak(now) && until.isBefore(limits.getBreakUntil())) {
            throw ApiException.conflict("ON_BREAK", "Ya tenés una pausa más larga", limits.getBreakUntil());
        }
        limits.setBreakUntil(until);
        return describe(userId, limitsRepository.save(limits), now);
    }

    /** Lanza el rechazo que corresponda. Quien llama ya tiene bloqueada la fila de la persona. */
    void check(User user, int amount, Instant now) {
        PlayLimits limits = limitsOf(user.getIdUser());
        if (limits.isOnBreak(now)) {
            throw ApiException.conflict("ON_BREAK", "Estás en una pausa", limits.getBreakUntil());
        }
        openSession(user.getIdUser(), now).filter(session -> isOver(session, limits, now)).ifPresent(session -> {
            throw ApiException.conflict("SESSION_LIMIT", "Llegaste a tu tiempo de juego. Descansá un rato",
                    session.end().plus(PlaySessions.REST));
        });
        int maxBet = limits.getMaxBet().at(now);
        if (amount > maxBet) {
            throw ApiException.conflict("BET_ABOVE_LIMIT", "Tu apuesta máxima es de %d créditos".formatted(maxBet));
        }
        int left = limits.getDailyLoss().at(now) - lostToday(user.getIdUser(), now);
        if (amount > left) {
            throw ApiException.conflict("DAILY_LOSS_LIMIT", left > 0
                    ? "Hoy podés arriesgar hasta %d créditos más".formatted(left)
                    : "Llegaste a tu límite de pérdida de hoy", tomorrow(now));
        }
        if (amount > user.getCredits()) {
            throw ApiException.conflict("INSUFFICIENT_CREDITS", "No te alcanzan los créditos para esta apuesta");
        }
    }

    private LimitsResponse describe(int userId, PlayLimits limits, Instant now) {
        Optional<Session> session = openSession(userId, now);
        Instant restUntil = session.filter(open -> isOver(open, limits, now))
                .map(open -> open.end().plus(PlaySessions.REST)).orElse(null);
        return new LimitsResponse(
                LimitsResponse.Limit.of(limits.getDailyLoss(), now),
                LimitsResponse.Limit.of(limits.getMaxBet(), now),
                LimitsResponse.Limit.of(limits.getSessionMinutes(), now),
                lostToday(userId, now),
                session.map(open -> (int) Duration.between(open.start(), now).toMinutes()).orElse(0),
                restUntil,
                limits.isOnBreak(now) ? limits.getBreakUntil() : null);
    }

    private boolean isOver(Session session, PlayLimits limits, Instant now) {
        return !now.isBefore(session.start().plus(Duration.ofMinutes(limits.getSessionMinutes().at(now))));
    }

    private Optional<Session> openSession(int userId, Instant now) {
        List<Session> sessions = PlaySessions.split(playRepository.findSince(userId, now.minus(LONGEST_SESSION)));
        return sessions.isEmpty() ? Optional.empty() : Optional.of(sessions.getLast()).filter(last -> last.isOpen(now));
    }

    /** Lo apostado menos lo cobrado hoy; negativo si va ganando. */
    private int lostToday(int userId, Instant now) {
        Instant midnight = now.atZone(ZONE).toLocalDate().atStartOfDay(ZONE).toInstant();
        return playRepository.findSince(userId, midnight).stream().mapToInt(play -> play.getAmount() - play.getPayout()).sum();
    }

    private static Instant tomorrow(Instant now) {
        return now.atZone(ZONE).toLocalDate().plusDays(1).atStartOfDay(ZONE).toInstant();
    }

    private PlayLimits limitsOf(int userId) {
        return limitsRepository.findById(userId).orElseGet(() -> new PlayLimits(userId));
    }

    /** Cambiar los límites espera a que termine una jugada en curso, y al revés. */
    private PlayLimits lock(int userId) {
        userRepository.findByIdForUpdate(userId).orElseThrow();
        return limitsOf(userId);
    }
}
