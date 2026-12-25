package com.awaregaming.AwareGaming.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;


/** El nombre y el email salen de la sesión. */
public record SupportContactRequestDto(
        @NotBlank(message = "Escribí un asunto") @Size(max = 120, message = "Usá hasta 120 caracteres") String subject,
        @NotBlank(message = "Escribí tu mensaje") @Size(max = 2000, message = "Usá hasta 2000 caracteres") String description) {
}
