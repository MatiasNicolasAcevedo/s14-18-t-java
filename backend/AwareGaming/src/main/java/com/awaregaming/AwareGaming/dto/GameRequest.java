package com.awaregaming.AwareGaming.dto;

import com.awaregaming.AwareGaming.validation.VisibleText;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.util.List;


public record GameRequest(
        @NotNull(message = "Escribí un nombre") @VisibleText(message = "Escribí un nombre") @Size(max = 60) String name,
        @NotNull List<@NotNull @VisibleText(message = "Escribí el texto") @Size(max = 255) String> features,
        @NotNull List<@NotNull @VisibleText(message = "Escribí el texto") @Size(max = 255) String> rules) {
}
