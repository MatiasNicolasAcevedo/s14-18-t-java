package com.awaregaming.AwareGaming.games;

import java.util.Arrays;
import java.util.List;
import java.util.stream.Collectors;
import java.util.stream.IntStream;
import java.util.stream.Stream;

/**
 * Slot Care: tres rodillos iguales de diez posiciones y una línea. Solo cobran tres símbolos iguales:
 * no hay premios menores a la apuesta, que en las máquinas reales disfrazan de triunfo una pérdida.
 */
public final class Slot {

    /** Los símbolos, con las posiciones que ocupan en cada rodillo y lo que pagan tres iguales. */
    public enum Symbol {
        W(1, 150),
        CHIP(2, 30),
        STAR(3, 10),
        HEART(4, 4);

        private final int stops;
        private final int multiplier;

        Symbol(int stops, int multiplier) {
            this.stops = stops;
            this.multiplier = multiplier;
        }

        public int multiplier() {
            return multiplier;
        }
    }

    private static final List<Symbol> REEL = Arrays.stream(Symbol.values())
            .flatMap(symbol -> Stream.generate(() -> symbol).limit(symbol.stops)).toList();
    public static final int STOPS = REEL.size();
    private static final Odds ODDS = Odds.of("LINE", IntStream.range(0, STOPS * STOPS * STOPS)
            .map(i -> multiplier(line(i / (STOPS * STOPS), i / STOPS % STOPS, i % STOPS))));

    private Slot() {
    }

    static List<Symbol> line(int first, int second, int third) {
        return List.of(REEL.get(first), REEL.get(second), REEL.get(third));
    }

    static int multiplier(List<Symbol> line) {
        return line.stream().distinct().count() == 1 ? line.getFirst().multiplier : 0;
    }

    public static Spin spin(int first, int second, int third) {
        List<Symbol> line = line(first, second, third);
        return new Spin(GameType.SLOT, ODDS, line.stream().map(Enum::name).collect(Collectors.joining("-")), multiplier(line));
    }

    public static List<Odds> odds() {
        return List.of(ODDS);
    }
}
