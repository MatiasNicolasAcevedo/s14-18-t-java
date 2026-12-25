package com.awaregaming.AwareGaming.service;

import com.awaregaming.AwareGaming.dto.*;
import com.awaregaming.AwareGaming.games.*;
import com.awaregaming.AwareGaming.model.Play;
import com.awaregaming.AwareGaming.model.User;
import com.awaregaming.AwareGaming.repository.IPlayRepository;
import com.awaregaming.AwareGaming.repository.IUserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Clock;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.random.RandomGenerator;

@Service
@RequiredArgsConstructor
public class PlayService {

    private static final int PAGE_SIZE = 20;

    private final IUserRepository userRepository;
    private final IPlayRepository playRepository;
    private final PlayLimitsService limits;
    private final RandomGenerator random;
    private final Clock clock;

    @Transactional
    public RouletteBetResponseDto playRoulette(RouletteBetRequestDto bet, int userId) {
        int landed = random.nextInt(Roulette.NUMBERS);
        Play play = settle(userId, bet.betAmount(), Roulette.spin(bet.betTypeRoulette(), bet.betNumber(), landed));
        return new RouletteBetResponseDto(result(play), play.getUser().getCredits(), landed,
                Roulette.isColor(landed) ? "COLOR" : "WHITE", play.getPayout());
    }

    @Transactional
    public DiceBetResponseDto playDice(DiceBetRequestDto bet, int userId) {
        int first = random.nextInt(6) + 1;
        int second = random.nextInt(6) + 1;
        Play play = settle(userId, bet.betAmount(), switch (bet.betType()) {
            case TOTAL -> Dice.total(bet.betDice1(), first, second);
            case INDIVIDUAL -> Dice.pair(bet.betDice1(), bet.betDice2(), first, second);
        });
        return new DiceBetResponseDto(result(play), play.getUser().getCredits(), first, second, first + second, play.getPayout());
    }

    @Transactional
    public SlotBetResponseDto playSlot(SlotBetRequestDto bet, int userId) {
        Spin spin = Slot.spin(random.nextInt(Slot.STOPS), random.nextInt(Slot.STOPS), random.nextInt(Slot.STOPS));
        Play play = settle(userId, bet.betAmount(), spin);
        return new SlotBetResponseDto(result(play), play.getUser().getCredits(),
                List.of(spin.outcome().split("-")), play.getPayout());
    }

    public Map<GameType, List<Odds>> odds() {
        return Map.of(GameType.ROULETTE, Roulette.odds(), GameType.DICE, Dice.odds(), GameType.SLOT, Slot.odds());
    }

    public PlayPageResponse history(int userId, int page) {
        return new PlayPageResponse(playRepository.findHistory(userId, PageRequest.of(page, PAGE_SIZE)));
    }

    /** Comprueba los límites, mueve los créditos y guarda la jugada. */
    private Play settle(int userId, int amount, Spin spin) {
        // La fila queda bloqueada: dos jugadas simultáneas se resuelven una después de la otra.
        User user = userRepository.findByIdForUpdate(userId).orElseThrow();
        Instant now = clock.instant();
        limits.check(user, amount, now);

        int payout = amount * spin.multiplier();
        user.setCredits(user.getCredits() - amount + payout);
        return playRepository.save(Play.builder()
                .user(user).game(spin.game()).bet(spin.odds().bet()).outcome(spin.outcome())
                .amount(amount).payout(payout).expectedPayout(amount * spin.odds().returnRate())
                .playedAt(now)
                .build());
    }

    private static String result(Play play) {
        return play.getPayout() > 0 ? "WIN" : "LOSE";
    }
}
