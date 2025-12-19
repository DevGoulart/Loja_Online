package com.kaua.ecommerce.controller;

import com.kaua.ecommerce.entity.User;
import com.kaua.ecommerce.repository.UserRepository;
import com.kaua.ecommerce.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/users")
@CrossOrigin(origins = "*")
public class UserController {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private UserService userService;

    private final BCryptPasswordEncoder passwordEncoder = new BCryptPasswordEncoder();

    @PutMapping("/update")
    public ResponseEntity<?> updateUser(@RequestBody Map<String, Object> request) {
        try {
            Object userIdObj = request.get("userId");
            if (userIdObj == null) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                        .body(Map.of("error", "ID do usuário é obrigatório"));
            }

            Long userId = userIdObj instanceof Integer ? 
                    ((Integer) userIdObj).longValue() : (Long) userIdObj;

            User user = userRepository.findById(userId).orElse(null);
            
            if (user == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(Map.of("error", "Usuário não encontrado"));
            }

            // Verificar se email já está em uso por outro usuário
            if (request.containsKey("email") && request.get("email") != null) {
                String newEmail = request.get("email").toString();
                if (!newEmail.equalsIgnoreCase(user.getEmail())) {
                    if (userRepository.existsByEmailIgnoreCase(newEmail.trim())) {
                        return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                                .body(Map.of("error", "Este email já está em uso"));
                    }
                    user.setEmail(newEmail.toLowerCase().trim());
                }
            }

            // Atualizar campos
            if (request.containsKey("name") && request.get("name") != null) {
                user.setName(request.get("name").toString());
            }
            if (request.containsKey("phone")) {
                user.setPhone(request.get("phone") != null ? request.get("phone").toString() : "");
            }
            if (request.containsKey("cpf")) {
                user.setCpf(request.get("cpf") != null ? request.get("cpf").toString() : null);
            }
            if (request.containsKey("birthdate")) {
                user.setBirthdate(request.get("birthdate") != null ? request.get("birthdate").toString() : null);
            }
            if (request.containsKey("profileImage")) {
                user.setProfileImage(request.get("profileImage") != null ? request.get("profileImage").toString() : null);
            }

            User updatedUser = userRepository.save(user);
            return ResponseEntity.ok(Map.of(
                "success", true,
                "user", userService.convertToDTO(updatedUser)
            ));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Erro ao atualizar dados do usuário"));
        }
    }

    @PostMapping("/change-password")
    public ResponseEntity<?> changePassword(@RequestBody Map<String, Object> request) {
        try {
            Object userIdObj = request.get("userId");
            String currentPassword = request.get("currentPassword") != null ? 
                    request.get("currentPassword").toString() : null;
            String newPassword = request.get("newPassword") != null ? 
                    request.get("newPassword").toString() : null;

            if (userIdObj == null || currentPassword == null || newPassword == null) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                        .body(Map.of("error", "Todos os campos são obrigatórios"));
            }

            if (newPassword.length() < 6) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                        .body(Map.of("error", "A nova senha deve ter pelo menos 6 caracteres"));
            }

            Long userId = userIdObj instanceof Integer ? 
                    ((Integer) userIdObj).longValue() : (Long) userIdObj;

            User user = userRepository.findById(userId).orElse(null);
            
            if (user == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(Map.of("error", "Usuário não encontrado"));
            }

            if (!passwordEncoder.matches(currentPassword, user.getPassword())) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                        .body(Map.of("error", "Senha atual incorreta"));
            }

            user.setPassword(passwordEncoder.encode(newPassword));
            userRepository.save(user);

            return ResponseEntity.ok(Map.of("success", true, "message", "Senha alterada com sucesso"));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Erro ao alterar senha"));
        }
    }
}
