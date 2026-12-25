package com.awaregaming.AwareGaming.games;

import com.awaregaming.AwareGaming.model.Enum.BetTypeRoulette;

import java.util.Arrays;
import java.util.List;
import java.util.Set;
import java.util.stream.IntStream;

/** Spin Wise: ruleta europea, del 0 al 36. El 0 pierde en todo menos en la apuesta al número 0. */
public final class Roulette {

    public static final int NUMBERS = 37;
    private static final Set<Integer> COLOR = Set.of(2, 4, 6, 8, 10, 11, 13, 15, 17, 20, 22, 24, 26, 28, 29, 31, 33, 35);

    private Roulette() {
    }

    public static boolean isColor(int landed) {
        return COLOR.contains(landed);
    }

    /** @param number el número apostado; solo cuenta en {@code NUMBER} */
    static int multiplier(BetTypeRoulette type, Integer number, int landed) {
        if (type == BetTypeRoulette.NUMBER) {
            return number == landed ? 36 : 0;
        }
        if (landed == 0) {
            return 0;
        }
        return switch (type) {
            case COLOR -> isColor(landed) ? 2 : 0;
            case WHITE -> isColor(landed) ? 0 : 2;
            case EVEN -> landed % 2 == 0 ? 2 : 0;
            case ODD -> landed % 2 == 1 ? 2 : 0;
            case LOWER_NUMBERS -> landed <= 18 ? 2 : 0;
            case HIGH_NUMBERS -> landed >= 19 ? 2 : 0;
            case FIRST_DOZEN -> landed <= 12 ? 3 : 0;
            case SECOND_DOZEN -> landed >= 13 && landed <= 24 ? 3 : 0;
            case THIRD_DOZEN -> landed >= 25 ? 3 : 0;
            case FIRST_ROW -> landed % 3 == 1 ? 3 : 0;
            case SECOND_ROW -> landed % 3 == 2 ? 3 : 0;
            case THIRD_ROW -> landed % 3 == 0 ? 3 : 0;
            case NUMBER -> throw new IllegalStateException("resuelto arriba");
        };
    }

    public static Spin spin(BetTypeRoulette type, Integer number, int landed) {
        String bet = type == BetTypeRoulette.NUMBER ? type + ":" + number : type.name();
        return new Spin(GameType.ROULETTE, odds(bet, type, number), String.valueOf(landed), multiplier(type, number, landed));
    }

    public static List<Odds> odds() {
        return Arrays.stream(BetTypeRoulette.values()).map(type -> odds(type.name(), type, 0)).toList();
    }

    private static Odds odds(String bet, BetTypeRoulette type, Integer number) {
        return Odds.of(bet, IntStream.range(0, NUMBERS).map(landed -> multiplier(type, number, landed)));
    }
}
