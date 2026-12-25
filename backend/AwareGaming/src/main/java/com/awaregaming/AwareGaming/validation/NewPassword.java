package com.awaregaming.AwareGaming.validation;

import jakarta.validation.Constraint;
import jakarta.validation.ConstraintValidator;
import jakarta.validation.ConstraintValidatorContext;
import jakarta.validation.Payload;

import java.lang.annotation.ElementType;
import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;
import java.lang.annotation.Target;
import java.nio.charset.StandardCharsets;

/** Una contraseña nueva: 8 caracteres o más y hasta los 72 bytes que mira BCrypt. Acepta {@code null}. */
@Constraint(validatedBy = NewPassword.Validator.class)
@Target(ElementType.FIELD)
@Retention(RetentionPolicy.RUNTIME)
public @interface NewPassword {

    String message() default "Usá entre 8 y 72 caracteres (las letras con tilde y la ñ cuentan doble)";

    Class<?>[] groups() default {};

    Class<? extends Payload>[] payload() default {};

    class Validator implements ConstraintValidator<NewPassword, String> {

        @Override
        public boolean isValid(String password, ConstraintValidatorContext context) {
            return password == null
                    || !password.isBlank()
                    && password.length() >= 8
                    && password.getBytes(StandardCharsets.UTF_8).length <= 72;
        }
    }
}
