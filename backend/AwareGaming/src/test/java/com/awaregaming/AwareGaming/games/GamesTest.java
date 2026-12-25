package com.awaregaming.AwareGaming.games;

import com.awaregaming.AwareGaming.model.Enum.BetTypeRoulette;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;

import java.util.List;
import java.util.function.Function;
import java.util.stream.Collectors;
import java.util.stream.IntStream;
import java.util.stream.Stream;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.within;

/** Los pagos, contados sobre todos los resultados posibles de cada juego. */
class GamesTest {

    @ParameterizedTest
    @CsvSource(textBlock = """
            COLOR,         2,  2 4 6 8 10 11 13 15 17 20 22 24 26 28 29 31 33 35
            WHITE,         2,  1 3 5 7 9 12 14 16 18 19 21 23 25 27 30 32 34 36
            EVEN,          2,  2 4 6 8 10 12 14 16 18 20 22 24 26 28 30 32 34 36
            ODD,           2,  1 3 5 7 9 11 13 15 17 19 21 23 25 27 29 31 33 35
            NUMBER,        36, 17
            LOWER_NUMBERS, 2,  1 2 3 4 5 6 7 8 9 10 11 12 13 14 15 16 17 18
            HIGH_NUMBERS,  2,  19 20 21 22 23 24 25 26 27 28 29 30 31 32 33 34 35 36
            FIRST_DOZEN,   3,  1 2 3 4 5 6 7 8 9 10 11 12
            SECOND_DOZEN,  3,  13 14 15 16 17 18 19 20 21 22 23 24
            THIRD_DOZEN,   3,  25 26 27 28 29 30 31 32 33 34 35 36
            FIRST_ROW,     3,  1 4 7 10 13 16 19 22 25 28 31 34
            SECOND_ROW,    3,  2 5 8 11 14 17 20 23 26 29 32 35
            THIRD_ROW,     3,  3 6 9 12 15 18 21 24 27 30 33 36
            """)
    void roulette_paysOnlyTheNumbersOfTheBet(BetTypeRoulette type, int multiplier, String winners) {
        List<Integer> expected = Stream.of(winners.split(" ")).map(Integer::valueOf).toList();

        for (int landed = 0; landed < Roulette.NUMBERS; landed++) {
            assertThat(Roulette.spin(type, 17, landed).multiplier())
                    .as("%s con el %d", type, landed)
                    .isEqualTo(expected.contains(landed) ? multiplier : 0);
        }
    }

    @Test
    void roulette_zeroOnlyPaysToZero() {
        assertThat(Roulette.spin(BetTypeRoulette.NUMBER, 0, 0).multiplier()).isEqualTo(36);
    }

    @Test
    void roulette_everyBetReturnsTheSame() {
        assertThat(Roulette.odds()).hasSize(13)
                .allSatisfy(odds -> {
                    assertThat(odds.returnRate()).isCloseTo(36 / 37.0, within(1e-12));
                    assertThat(odds.lossPer100()).isEqualTo(2.7);
                });
    }

    @ParameterizedTest
    @CsvSource({"2,35,1", "3,17,2", "4,11,3", "5,8,4", "6,7,5", "7,5,6", "8,7,5", "9,8,4", "10,11,3", "11,17,2", "12,35,1"})
    void dice_eachTotalPaysByItsChanceAndNeverFavorsThePlayer(int total, int multiplier, int ways) {
        List<Spin> wins = rolls().map(roll -> Dice.total(total, roll[0], roll[1])).filter(spin -> spin.multiplier() > 0).toList();

        assertThat(wins).hasSize(ways).allMatch(spin -> spin.multiplier() == multiplier);
        Odds odds = wins.getFirst().odds();
        assertThat(odds.winChance()).isCloseTo(ways / 36.0, within(1e-12));
        assertThat(odds.returnRate()).isCloseTo(ways * multiplier / 36.0, within(1e-12)).isLessThan(1);
    }

    @Test
    void dice_pairIsOrdered() {
        assertThat(rolls().map(roll -> Dice.pair(2, 5, roll[0], roll[1])).filter(spin -> spin.multiplier() > 0))
                .singleElement().satisfies(spin -> {
                    assertThat(spin.outcome()).isEqualTo("2-5");
                    assertThat(spin.multiplier()).isEqualTo(35);
                    assertThat(spin.odds().returnRate()).isCloseTo(35 / 36.0, within(1e-12));
                });
    }

    @Test
    void slot_theThousandLinesPayOnlyThreeOfAKind() {
        List<Spin> all = IntStream.range(0, 1000).mapToObj(i -> Slot.spin(i / 100, i / 10 % 10, i % 10)).toList();

        assertThat(all.stream().filter(spin -> spin.multiplier() > 0)
                .collect(Collectors.groupingBy(Function.identity(), Collectors.counting())).entrySet())
                .extracting(e -> e.getKey().outcome(), e -> e.getKey().multiplier(), java.util.Map.Entry::getValue)
                .containsExactlyInAnyOrder(
                        org.assertj.core.groups.Tuple.tuple("W-W-W", 150, 1L),
                        org.assertj.core.groups.Tuple.tuple("CHIP-CHIP-CHIP", 30, 8L),
                        org.assertj.core.groups.Tuple.tuple("STAR-STAR-STAR", 10, 27L),
                        org.assertj.core.groups.Tuple.tuple("HEART-HEART-HEART", 4, 64L));
        Odds odds = Slot.odds().getFirst();
        assertThat(odds.returnRate()).isEqualTo(all.stream().mapToInt(Spin::multiplier).sum() / 1000.0).isEqualTo(0.916);
        assertThat(odds.winChance()).isEqualTo(0.1);
        assertThat(odds.prizes()).extracting(Odds.Prize::multiplier).containsExactly(150, 30, 10, 4);
    }

    private static Stream<int[]> rolls() {
        return IntStream.range(0, 36).mapToObj(i -> new int[]{i / 6 + 1, i % 6 + 1});
    }
}
