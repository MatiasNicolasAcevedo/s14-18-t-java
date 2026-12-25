package com.awaregaming.AwareGaming.dto;

import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;


/** Solo cambia lo que llega. El email, la edad, el rol y los créditos no se editan. */
public record UserUpdateRequest(
        @Pattern(regexp = NOT_BLANK, message = "Ingresá tu nombre") @Size(max = 60, message = "Usá hasta 60 caracteres") String firstName,
        @Pattern(regexp = NOT_BLANK, message = "Ingresá tu apellido") @Size(max = 60, message = "Usá hasta 60 caracteres") String lastName,
        @Pattern(regexp = NOT_BLANK, message = "Ingresá tu DNI") @Size(max = 20, message = "Usá hasta 20 caracteres") String dni,
        @Size(min = 8, max = 72, message = "Usá entre 8 y 72 caracteres") String password,
        String currentPassword) {

    private static final String NOT_BLANK = "(?s).*\\S.*";
}
