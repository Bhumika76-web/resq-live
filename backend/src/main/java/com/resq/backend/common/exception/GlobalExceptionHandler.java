package com.resq.backend.common.exception;

import jakarta.validation.ConstraintViolationException;
import jakarta.persistence.OptimisticLockException;

import org.springframework.dao.OptimisticLockingFailureException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.LinkedHashMap;
import java.util.Map;

@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(DuplicateEmailException.class)
    public ResponseEntity<Map<String, Object>> handleDuplicateEmail(
            DuplicateEmailException exception
    ) {
        return error(409, exception.getMessage());
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<Map<String, Object>> handleValidation(
            MethodArgumentNotValidException exception
    ) {
        Map<String, String> errors = new LinkedHashMap<>();

        exception.getBindingResult()
                .getFieldErrors()
                .forEach(e -> errors.putIfAbsent(
                        e.getField(),
                        e.getDefaultMessage()
                ));

        return ResponseEntity.badRequest()
                .body(Map.of(
                    "status", 400,
                    "message", "Validation failed",
                    "errors", errors
                ));
    }

    @ExceptionHandler(ConstraintViolationException.class)
    public ResponseEntity<Map<String, Object>> handleConstraints(
            ConstraintViolationException exception
    ) {
        Map<String, String> errors = new LinkedHashMap<>();

        exception.getConstraintViolations()
                .forEach(v -> errors.putIfAbsent(
                        v.getPropertyPath().toString(),
                        v.getMessage()
                ));

        return ResponseEntity.badRequest()
                .body(Map.of(
                    "status", 400,
                    "message", "Validation failed",
                    "errors", errors
                ));
    }

    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<Map<String, Object>> handleInvalidArgument(
            IllegalArgumentException exception
    ) {
        return error(400, "Invalid request data");
    }

    @ExceptionHandler(InvalidCredentialsException.class)
    public ResponseEntity<Map<String, Object>> handleInvalidCredentials(
            InvalidCredentialsException exception
    ) {
        return error(401, exception.getMessage());
    }

    @ExceptionHandler(ResponseStatusException.class)
    public ResponseEntity<Map<String, Object>> handleStatus(
            ResponseStatusException exception
    ) {
        return error(
                exception.getStatusCode().value(),
                exception.getReason() == null
                    ? "Request failed"
                    : exception.getReason()
        );
    }

    @ExceptionHandler({
        OptimisticLockingFailureException.class,
        OptimisticLockException.class
    })
    public ResponseEntity<Map<String, Object>> handleConcurrency(
            Exception exception
    ) {
        return error(
                409,
                "Incident was updated by another user. Refresh and retry."
        );
    }

    private ResponseEntity<Map<String, Object>> error(
            int status,
            String message
    ) {
        return ResponseEntity.status(status)
                .body(Map.of(
                        "status", status,
                        "message", message
                ));
    }
}
