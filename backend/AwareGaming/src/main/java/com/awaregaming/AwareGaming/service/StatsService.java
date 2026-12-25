package com.awaregaming.AwareGaming.service;

import com.awaregaming.AwareGaming.dto.StatsResponse;
import com.awaregaming.AwareGaming.dto.StatsResponse.Totals;
import com.awaregaming.AwareGaming.games.GameType;
import com.awaregaming.AwareGaming.model.Play;
import com.awaregaming.AwareGaming.repository.IPlayRepository;
import com.awaregaming.AwareGaming.service.PlaySessions.Session;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.Clock;
import java.time.Instant;
import java.time.LocalDate;
import java.util.Arrays;
import java.util.List;
import java.util.function.Predicate;

import static com.awaregaming.AwareGaming.service.PlayLimitsService.ZONE;

/** Lo que pasó de verdad, al lado de lo que predice la matemática. */
@Service
@RequiredArgsConstructor
public class StatsService {

    private final IPlayRepository playRepository;
    private final Clock clock;

    /** @param days días de Buenos Aires, contando el de hoy */
    public StatsResponse get(int userId, int days) {
        LocalDate today = LocalDate.ofInstant(clock.instant(), ZONE);
        LocalDate first = today.minusDays(days - 1);
        List<Play> plays = playRepository.findSince(userId, first.atStartOfDay(ZONE).toInstant());
        return new StatsResponse(
                totals(plays, play -> true),
                first.datesUntil(today.plusDays(1))
                        .map(day -> new StatsResponse.Day(day, totals(plays, play -> dayOf(play.getPlayedAt()).equals(day))))
                        .toList(),
                Arrays.stream(GameType.values())
                        .map(game -> new StatsResponse.Game(game, totals(plays, play -> play.getGame() == game)))
                        .toList());
    }

    private static Totals totals(List<Play> all, Predicate<Play> filter) {
        List<Play> plays = all.stream().filter(filter).toList();
        int wagered = plays.stream().mapToInt(Play::getAmount).sum();
        int paid = plays.stream().mapToInt(Play::getPayout).sum();
        double expected = plays.stream().mapToDouble(Play::getExpectedPayout).sum() - wagered;
        return new Totals(PlaySessions.split(plays).stream().mapToInt(Session::minutes).sum(),
                plays.size(), wagered, paid, paid - wagered, Math.round(expected * 10) / 10.0);
    }

    private static LocalDate dayOf(Instant instant) {
        return LocalDate.ofInstant(instant, ZONE);
    }
}
