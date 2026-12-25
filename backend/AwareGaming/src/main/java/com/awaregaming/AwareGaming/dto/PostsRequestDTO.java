package com.awaregaming.AwareGaming.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;


/** El autor es siempre quien tiene la sesión. */
public record PostsRequestDTO(
        @NotBlank(message = "Escribí un título") @Size(max = 120, message = "Usá hasta 120 caracteres") String title,
        @NotBlank(message = "Escribí el texto") @Size(max = 1000, message = "Usá hasta 1000 caracteres") String description) {
}
