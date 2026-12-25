package com.awaregaming.AwareGaming.auth;

import com.awaregaming.AwareGaming.validation.NewPassword;
import com.awaregaming.AwareGaming.validation.VisibleText;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Builder;


@Builder
public record RegisterRequest(
        @NotNull(message = "Ingresá tu nombre") @VisibleText(message = "Ingresá tu nombre") @Size(max = 60, message = "Usá hasta 60 caracteres") String firstName,
        @NotNull(message = "Ingresá tu apellido") @VisibleText(message = "Ingresá tu apellido") @Size(max = 60, message = "Usá hasta 60 caracteres") String lastName,
        @NotNull(message = "Ingresá tu email") @VisibleText(message = "Ingresá tu email") @Email(message = "Ingresá un email válido") @Size(max = 120, message = "Usá hasta 120 caracteres") String email,
        @NotNull(message = "Ingresá una contraseña") @NewPassword String password,
        @NotNull(message = "Ingresá tu DNI") @VisibleText(message = "Ingresá tu DNI") @Size(max = 20, message = "Usá hasta 20 caracteres") String dni,
        @NotNull(message = "Ingresá tu edad") @Max(value = 120, message = "Revisá tu edad") Integer age) {
}
