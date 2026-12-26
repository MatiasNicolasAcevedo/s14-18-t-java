package com.awaregaming.AwareGaming.dto;

import com.awaregaming.AwareGaming.model.Enum.PostCategory;
import com.awaregaming.AwareGaming.validation.VisibleText;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/** El autor es siempre quien tiene la sesión. */
public record PostRequest(
        @NotNull(message = "Escribí un título") @VisibleText(message = "Escribí un título") @Size(max = 120, message = "Usá hasta 120 caracteres") String title,
        @NotNull(message = "Escribí el texto") @VisibleText(message = "Escribí el texto") @Size(max = 1000, message = "Usá hasta 1000 caracteres") String description,
        @NotNull(message = "Elegí una categoría") PostCategory category) {
}
