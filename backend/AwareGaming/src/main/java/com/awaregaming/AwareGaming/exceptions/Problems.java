package com.awaregaming.AwareGaming.exceptions;

import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;


/** Todos los errores de la API salen con esta forma (RFC 9457 más {@code code}). */
public final class Problems {

    private Problems() {
    }

    public static ProblemDetail of(HttpStatus status, String code, String detail) {
        ProblemDetail problem = ProblemDetail.forStatusAndDetail(status, detail);
        problem.setProperty("code", code);
        return problem;
    }

    public static ProblemDetail unauthenticated() {
        return of(HttpStatus.UNAUTHORIZED, "UNAUTHENTICATED", "Iniciá sesión para continuar");
    }

    public static ProblemDetail forbidden() {
        return of(HttpStatus.FORBIDDEN, "FORBIDDEN", "No tenés permiso para hacer esto");
    }
}
