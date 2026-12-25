package com.awaregaming.AwareGaming.dto;

import com.awaregaming.AwareGaming.model.PlayLimits;

import java.time.Instant;

/**
 * @param lostToday      lo perdido hoy, neto; negativo si va ganando
 * @param sessionPlayed  minutos desde que empezó la sesión en curso; 0 si no hay
 * @param restUntil      hasta cuándo descansar, si llegó al tiempo máximo
 * @param breakUntil     hasta cuándo dura la pausa, si está en una
 */
public record LimitsResponse(Limit dailyLoss, Limit maxBet, Limit sessionMinutes,
                             int lostToday, int sessionPlayed, Instant restUntil, Instant breakUntil) {

    /** @param next el valor que va a regir desde {@code nextAt}; {@code null} si no hay cambio en espera */
    public record Limit(int value, Integer next, Instant nextAt) {

        public static Limit of(PlayLimits.Limit limit, Instant now) {
            int current = limit.at(now);
            boolean waiting = limit.getNext() != null && now.isBefore(limit.getNextAt());
            return new Limit(current, waiting ? limit.getNext() : null, waiting ? limit.getNextAt() : null);
        }
    }
}
