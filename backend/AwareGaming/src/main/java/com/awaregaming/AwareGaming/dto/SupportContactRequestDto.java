package com.awaregaming.AwareGaming.dto;

import com.awaregaming.AwareGaming.validation.VisibleText;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;


/** El nombre y el email salen de la sesión. */
public record SupportContactRequestDto(
        @NotNull(message = "Escribí un asunto") @VisibleText(message = "Escribí un asunto") @Size(max = 120, message = "Usá hasta 120 caracteres") String subject,
        @NotNull(message = "Escribí tu mensaje") @VisibleText(message = "Escribí tu mensaje") @Size(max = 2000, message = "Usá hasta 2000 caracteres") String description) {
}
