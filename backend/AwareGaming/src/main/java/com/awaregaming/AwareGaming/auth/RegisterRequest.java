package com.awaregaming.AwareGaming.auth;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Builder;


@Builder
public record RegisterRequest(
        @NotBlank(message = "Ingresá tu nombre") @Size(max = 60, message = "Usá hasta 60 caracteres") String firstName,
        @NotBlank(message = "Ingresá tu apellido") @Size(max = 60, message = "Usá hasta 60 caracteres") String lastName,
        @NotBlank(message = "Ingresá tu email") @Email(message = "Ingresá un email válido") @Size(max = 120, message = "Usá hasta 120 caracteres") String email,
        // BCrypt solo mira los primeros 72 bytes
        @NotBlank(message = "Ingresá una contraseña") @Size(min = 8, max = 72, message = "Usá entre 8 y 72 caracteres") String password,
        @NotBlank(message = "Ingresá tu DNI") @Size(max = 20, message = "Usá hasta 20 caracteres") String dni,
        @NotNull(message = "Ingresá tu edad") @Max(value = 120, message = "Revisá tu edad") Integer age) {
}
