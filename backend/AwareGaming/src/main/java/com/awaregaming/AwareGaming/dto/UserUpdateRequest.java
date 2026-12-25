package com.awaregaming.AwareGaming.dto;

import com.awaregaming.AwareGaming.validation.NewPassword;
import com.awaregaming.AwareGaming.validation.VisibleText;
import jakarta.validation.constraints.Size;


/** Solo cambia lo que llega. El email, la edad, el rol y los créditos no se editan. */
public record UserUpdateRequest(
        @VisibleText(message = "Ingresá tu nombre") @Size(max = 60, message = "Usá hasta 60 caracteres") String firstName,
        @VisibleText(message = "Ingresá tu apellido") @Size(max = 60, message = "Usá hasta 60 caracteres") String lastName,
        @VisibleText(message = "Ingresá tu DNI") @Size(max = 20, message = "Usá hasta 20 caracteres") String dni,
        @NewPassword String password,
        String currentPassword) {
}
