package com.awaregaming.AwareGaming.auth;

import com.awaregaming.AwareGaming.validation.VisibleText;
import jakarta.validation.constraints.NotNull;


public record LoginRequest(
        @NotNull(message = "Ingresá tu email") @VisibleText(message = "Ingresá tu email") String email,
        @NotNull(message = "Ingresá tu contraseña") @VisibleText(message = "Ingresá tu contraseña") String password) {
}
