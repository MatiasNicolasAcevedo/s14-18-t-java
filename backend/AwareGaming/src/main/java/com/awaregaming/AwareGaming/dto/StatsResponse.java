package com.awaregaming.AwareGaming.dto;

import com.awaregaming.AwareGaming.games.GameType;

import java.time.LocalDate;
import java.util.List;

public record StatsResponse(Totals total, List<Day> days, List<Game> games) {

    /**
     * @param net         lo cobrado menos lo apostado
     * @param expectedNet el resultado promedio de esas mismas apuestas
     */
    public record Totals(int minutes, int plays, int wagered, int paid, int net, double expectedNet) {
    }

    public record Day(LocalDate date, Totals totals) {
    }

    public record Game(GameType game, Totals totals) {
    }
}
