package com.awaregaming.AwareGaming.games;

import java.util.List;
import java.util.stream.IntStream;
import java.util.stream.Stream;

/** Dice Aware: dos dados. Se apuesta a la suma o al valor exacto de cada dado, en orden. */
public final class Dice {

    private static final int PAIR_MULTIPLIER = 35;

    private Dice() {
    }

    /** Cuanto más probable la suma, menos paga. Todas devuelven menos de lo apostado a la larga. */
    static int totalMultiplier(int total) {
        return switch (total) {
            case 2, 12 -> 35;
            case 3, 11 -> 17;
            case 4, 10 -> 11;
            case 5, 9 -> 8;
            case 6, 8 -> 7;
            case 7 -> 5;
            default -> throw new IllegalArgumentException("suma imposible: " + total);
        };
    }

    public static Spin total(int total, int first, int second) {
        return new Spin(GameType.DICE, totalOdds(total), first + "-" + second,
                first + second == total ? totalMultiplier(total) : 0);
    }

    public static Spin pair(int wantedFirst, int wantedSecond, int first, int second) {
        return new Spin(GameType.DICE, pairOdds("PAIR:" + wantedFirst + "-" + wantedSecond, wantedFirst, wantedSecond),
                first + "-" + second, first == wantedFirst && second == wantedSecond ? PAIR_MULTIPLIER : 0);
    }

    public static List<Odds> odds() {
        return Stream.concat(IntStream.rangeClosed(2, 12).mapToObj(Dice::totalOdds),
                Stream.of(pairOdds("PAIR", 1, 1))).toList();
    }

    private static Odds totalOdds(int total) {
        return Odds.of("TOTAL:" + total, IntStream.range(0, 36)
                .map(roll -> roll / 6 + roll % 6 + 2 == total ? totalMultiplier(total) : 0));
    }

    private static Odds pairOdds(String bet, int first, int second) {
        return Odds.of(bet, IntStream.range(0, 36)
                .map(roll -> roll / 6 + 1 == first && roll % 6 + 1 == second ? PAIR_MULTIPLIER : 0));
    }
}
