package com.awaregaming.AwareGaming.dto;

import org.hibernate.validator.constraints.Range;

/** Solo cambia lo que llega. */
public record LimitsRequest(
        @Range(min = 10, max = 1000, message = "Elegí entre 10 y 1000 créditos") Integer dailyLoss,
        @Range(min = 1, max = 100, message = "Elegí entre 1 y 100 créditos") Integer maxBet,
        @Range(min = 5, max = 120, message = "Elegí entre 5 y 120 minutos") Integer sessionMinutes) {
}
