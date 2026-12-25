package com.awaregaming.AwareGaming.exceptions;

import lombok.extern.slf4j.Slf4j;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpStatusCode;
import org.springframework.http.ProblemDetail;
import org.springframework.http.ResponseEntity;
import org.springframework.mail.MailException;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.AuthenticationException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.context.request.WebRequest;
import org.springframework.web.servlet.mvc.method.annotation.ResponseEntityExceptionHandler;
import java.sql.SQLException;
import java.util.Map;
import java.util.Objects;
import java.util.TreeMap;


@Slf4j
@RestControllerAdvice
public class GlobalExceptionHandler extends ResponseEntityExceptionHandler {

    @ExceptionHandler
    ProblemDetail api(ApiException e) {
        ProblemDetail problem = Problems.of(e.getStatus(), e.getCode(), e.getMessage());
        if (e.getAvailableAt() != null) {
            problem.setProperty("availableAt", e.getAvailableAt());
        }
        return problem;
    }

    @ExceptionHandler
    ProblemDetail unauthenticated(AuthenticationException e) {
        return Problems.unauthenticated();
    }

    @ExceptionHandler
    ProblemDetail forbidden(AccessDeniedException e) {
        return Problems.forbidden();
    }

    @ExceptionHandler
    ProblemDetail rejectedByTheDatabase(DataIntegrityViolationException e) {
        // Clase 22 de SQL: el dato no se puede guardar (por ejemplo, un carácter nulo), no choca con otro
        if (e.getMostSpecificCause() instanceof SQLException sql && Objects.toString(sql.getSQLState(), "").startsWith("22")) {
            return Problems.of(HttpStatus.BAD_REQUEST, "INVALID_REQUEST", "Revisá los datos enviados");
        }
        log.warn("Conflicto de datos: {}", e.getMostSpecificCause().getClass().getSimpleName());
        return Problems.of(HttpStatus.CONFLICT, "CONFLICT", "Los datos chocan con otros ya guardados");
    }

    @ExceptionHandler
    ProblemDetail mail(MailException e) {
        log.error("No se pudo enviar el mail", e);
        return Problems.of(HttpStatus.SERVICE_UNAVAILABLE, "MAIL_UNAVAILABLE", "No pudimos enviar el mensaje. Probá más tarde");
    }

    @ExceptionHandler
    ProblemDetail unexpected(Exception e) {
        log.error("Error inesperado", e);
        return Problems.of(HttpStatus.INTERNAL_SERVER_ERROR, "INTERNAL_ERROR", "Ocurrió un error inesperado");
    }

    @Override
    protected ResponseEntity<Object> handleMethodArgumentNotValid(
            MethodArgumentNotValidException e, HttpHeaders headers, HttpStatusCode status, WebRequest request) {
        Map<String, String> errors = new TreeMap<>();
        e.getFieldErrors().forEach(error -> errors.putIfAbsent(error.getField(), error.getDefaultMessage()));
        ProblemDetail problem = Problems.of(HttpStatus.BAD_REQUEST, "INVALID_REQUEST", "Revisá los datos enviados");
        problem.setProperty("errors", errors);
        return handleExceptionInternal(e, problem, headers, status, request);
    }

    /** Los errores que arma Spring (JSON ilegible, método no permitido…) también llevan {@code code}. */
    @Override
    protected ResponseEntity<Object> createResponseEntity(
            Object body, HttpHeaders headers, HttpStatusCode status, WebRequest request) {
        if (body instanceof ProblemDetail problem && (problem.getProperties() == null || !problem.getProperties().containsKey("code"))) {
            HttpStatus known = HttpStatus.resolve(status.value());
            problem.setProperty("code", status.value() == 400 ? "INVALID_REQUEST" : known == null ? "ERROR" : known.name());
        }
        return super.createResponseEntity(body, headers, status, request);
    }
}
