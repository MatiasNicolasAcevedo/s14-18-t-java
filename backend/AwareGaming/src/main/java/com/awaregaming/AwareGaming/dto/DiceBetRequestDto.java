package com.awaregaming.AwareGaming.dto;

import com.awaregaming.AwareGaming.model.Enum.BetTypeDice;
import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;


/** TOTAL: la suma va en {@code betDice1} (2 a 12). INDIVIDUAL: un valor por dado (1 a 6). */
public record DiceBetRequestDto(
        @NotNull(message = "Elegí el tipo de apuesta") BetTypeDice betType,
        @NotNull(message = "Elegí cuánto apostar") @Min(value = 1, message = "Apostá al menos 1 crédito") Integer betAmount,
        Integer betDice1,
        Integer betDice2) {

    @AssertTrue(message = "Elegí una suma del 2 al 12, o un valor del 1 al 6 para cada dado")
    public boolean isDiceValid() {
        if (betType == null) {
            return true;
        }
        return switch (betType) {
            case TOTAL -> between(betDice1, 2, 12);
            case INDIVIDUAL -> between(betDice1, 1, 6) && between(betDice2, 1, 6);
        };
    }

    private static boolean between(Integer value, int min, int max) {
        return value != null && value >= min && value <= max;
    }
}
