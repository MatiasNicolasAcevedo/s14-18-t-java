package com.awaregaming.AwareGaming.auth;

import jakarta.validation.constraints.NotBlank;


public record LoginRequest(
        @NotBlank(message = "Ingresá tu email") String email,
        @NotBlank(message = "Ingresá tu contraseña") String password) {
}
