package com.kaua.ecommerce.exception;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.http.converter.HttpMessageNotWritableException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;
import org.springframework.dao.DataAccessException;

import java.util.HashMap;
import java.util.Map;

@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(Exception.class)
    public ResponseEntity<Map<String, Object>> handleException(Exception e) {
        System.err.println("=== GLOBAL EXCEPTION HANDLER ===");
        System.err.println("Tipo do erro: " + e.getClass().getName());
        System.err.println("Mensagem: " + e.getMessage());
        if (e.getCause() != null) {
            System.err.println("Causa: " + e.getCause().getMessage());
            System.err.println("Tipo da causa: " + e.getCause().getClass().getName());
        }
        System.err.println("Stack trace completo:");
        e.printStackTrace(); // Log da exceção para debug
        
        Map<String, Object> response = new HashMap<>();
        response.put("error", "Erro interno do servidor");
        response.put("message", e.getMessage() != null ? e.getMessage() : "Erro desconhecido");
        response.put("type", e.getClass().getName());
        response.put("status", 500);
        if (e.getCause() != null) {
            response.put("cause", e.getCause().getMessage());
            response.put("causeType", e.getCause().getClass().getName());
        }
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
    }

    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<Map<String, Object>> handleIllegalArgumentException(IllegalArgumentException e) {
        Map<String, Object> response = new HashMap<>();
        response.put("error", "Argumento inválido");
        response.put("message", e.getMessage());
        response.put("status", 400);
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
    }

    @ExceptionHandler(MethodArgumentTypeMismatchException.class)
    public ResponseEntity<Map<String, Object>> handleMethodArgumentTypeMismatch(MethodArgumentTypeMismatchException e) {
        Map<String, Object> response = new HashMap<>();
        response.put("error", "Tipo de argumento inválido");
        response.put("message", "O parâmetro '" + e.getName() + "' deve ser do tipo correto");
        response.put("status", 400);
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
    }

    @ExceptionHandler(NullPointerException.class)
    public ResponseEntity<Map<String, Object>> handleNullPointerException(NullPointerException e) {
        e.printStackTrace();
        Map<String, Object> response = new HashMap<>();
        response.put("error", "Erro interno do servidor");
        response.put("message", "Referência nula encontrada");
        response.put("status", 500);
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
    }

    @ExceptionHandler(DataAccessException.class)
    public ResponseEntity<Map<String, Object>> handleDataAccessException(DataAccessException e) {
        e.printStackTrace();
        Map<String, Object> response = new HashMap<>();
        response.put("error", "Erro ao acessar banco de dados");
        response.put("message", e.getMessage());
        response.put("status", 500);
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
    }

    @ExceptionHandler(HttpMessageNotWritableException.class)
    public ResponseEntity<Map<String, Object>> handleHttpMessageNotWritableException(HttpMessageNotWritableException e) {
        e.printStackTrace();
        Map<String, Object> response = new HashMap<>();
        response.put("error", "Erro ao serializar resposta");
        response.put("message", e.getMessage());
        response.put("status", 500);
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
    }

    @ExceptionHandler(HttpMessageNotReadableException.class)
    public ResponseEntity<Map<String, Object>> handleHttpMessageNotReadableException(HttpMessageNotReadableException e) {
        e.printStackTrace();
        Map<String, Object> response = new HashMap<>();
        response.put("error", "Erro ao processar requisição");
        String message = "Formato de dados inválido";
        if (e.getMessage() != null) {
            if (e.getMessage().contains("UTF-8")) {
                message = "Erro de encoding UTF-8. Verifique os caracteres especiais na requisição.";
            } else if (e.getCause() != null) {
                message = "Formato de dados inválido: " + e.getCause().getMessage();
            }
        }
        response.put("message", message);
        response.put("status", 400);
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
    }
}

