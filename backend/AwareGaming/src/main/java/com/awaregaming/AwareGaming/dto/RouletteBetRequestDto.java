package com.awaregaming.AwareGaming.dto;

import com.awaregaming.AwareGaming.model.Enum.BetTypeRoulette;
import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;


public record RouletteBetRequestDto(
        @NotNull(message = "Elegí el tipo de apuesta") BetTypeRoulette betTypeRoulette,
        @NotNull(message = "Elegí cuánto apostar") @Min(value = 1, message = "Apostá al menos 1 crédito") Integer betAmount,
        @Min(value = 0, message = "Elegí un número del 0 al 36") @Max(value = 36, message = "Elegí un número del 0 al 36") Integer betNumber) {

    @AssertTrue(message = "Elegí un número del 0 al 36")
    public boolean isNumberPresent() {
        return betTypeRoulette != BetTypeRoulette.NUMBER || betNumber != null;
    }
}
