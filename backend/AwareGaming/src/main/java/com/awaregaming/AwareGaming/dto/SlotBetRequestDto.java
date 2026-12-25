package com.awaregaming.AwareGaming.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

public record SlotBetRequestDto(
        @NotNull(message = "Elegí cuánto apostar") @Min(value = 1, message = "Apostá al menos 1 crédito") Integer betAmount) {
}
