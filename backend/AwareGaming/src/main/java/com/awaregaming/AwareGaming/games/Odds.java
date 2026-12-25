package com.awaregaming.AwareGaming.games;

import java.util.List;
import java.util.stream.IntStream;

/**
 * Lo que la matemática dice de una apuesta, contado sobre todos los resultados posibles.
 *
 * @param bet           la apuesta, como la guarda el historial
 * @param winChance     probabilidad de cobrar algo, de 0 a 1
 * @param returnRate    parte de lo apostado que vuelve en promedio, de 0 a 1
 * @param lossPer100    créditos que se pierden en promedio cada 100 apostados
 * @param prizes        premios posibles, del mayor al menor
 */
public record Odds(String bet, double winChance, double returnRate, double lossPer100, List<Prize> prizes) {

    /** @param multiplier veces que se cobra la apuesta, con la apuesta incluida */
    public record Prize(int multiplier, double chance) {
    }

    /** Cada elemento de {@code multipliers} es un resultado, todos igual de probables. */
    static Odds of(String bet, IntStream multipliers) {
        int[] all = multipliers.toArray();
        double total = all.length;
        List<Prize> prizes = IntStream.of(all).filter(m -> m > 0).distinct().map(m -> -m).sorted().map(m -> -m)
                .mapToObj(m -> new Prize(m, IntStream.of(all).filter(other -> other == m).count() / total))
                .toList();
        double returnRate = IntStream.of(all).sum() / total;
        return new Odds(bet, IntStream.of(all).filter(m -> m > 0).count() / total, returnRate,
                Math.round((1 - returnRate) * 1000) / 10.0, prizes);
    }
}
