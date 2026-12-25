package com.awaregaming.AwareGaming.exceptions;

import lombok.Getter;
import org.springframework.http.HttpStatus;

import java.time.Instant;


/** Rechazo previsto: el código HTTP, un {@code code} estable para el front y un texto para la persona. */
@Getter
public class ApiException extends RuntimeException {

    private final HttpStatus status;
    private final String code;
    /** Cuándo deja de regir el rechazo, si termina solo. */
    private final Instant availableAt;

    public ApiException(HttpStatus status, String code, String message) {
        this(status, code, message, null);
    }

    private ApiException(HttpStatus status, String code, String message, Instant availableAt) {
        super(message);
        this.status = status;
        this.code = code;
        this.availableAt = availableAt;
    }

    public static ApiException notFound(String message) {
        return new ApiException(HttpStatus.NOT_FOUND, "NOT_FOUND", message);
    }

    public static ApiException badRequest(String message) {
        return new ApiException(HttpStatus.BAD_REQUEST, "INVALID_REQUEST", message);
    }

    public static ApiException conflict(String code, String message) {
        return new ApiException(HttpStatus.CONFLICT, code, message);
    }

    public static ApiException conflict(String code, String message, Instant availableAt) {
        return new ApiException(HttpStatus.CONFLICT, code, message, availableAt);
    }
}
