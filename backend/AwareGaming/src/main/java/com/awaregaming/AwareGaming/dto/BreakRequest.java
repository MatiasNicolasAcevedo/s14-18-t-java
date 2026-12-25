package com.awaregaming.AwareGaming.dto;

import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.NotNull;

import java.util.Set;

public record BreakRequest(@NotNull(message = "Elegí cuántos días") Integer days) {

    @AssertTrue(message = "Elegí 1, 7 o 30 días")
    public boolean isLengthValid() {
        return days == null || Set.of(1, 7, 30).contains(days);
    }
}
