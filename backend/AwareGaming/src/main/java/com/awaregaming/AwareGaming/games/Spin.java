package com.awaregaming.AwareGaming.games;

/**
 * Una jugada ya resuelta.
 *
 * @param outcome    lo que salió, como lo guarda el historial
 * @param multiplier veces que se cobra la apuesta; 0 si perdió
 */
public record Spin(GameType game, Odds odds, String outcome, int multiplier) {
}
