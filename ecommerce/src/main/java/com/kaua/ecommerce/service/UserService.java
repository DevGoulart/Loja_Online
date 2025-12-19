package com.kaua.ecommerce.service;

import com.kaua.ecommerce.dto.AuthResponse;
import com.kaua.ecommerce.dto.LoginRequest;
import com.kaua.ecommerce.dto.RegisterRequest;
import com.kaua.ecommerce.dto.UserDTO;
import com.kaua.ecommerce.entity.User;
import com.kaua.ecommerce.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.Optional;

@Service
public class UserService {

    @Autowired
    private UserRepository userRepository;

    private final BCryptPasswordEncoder passwordEncoder = new BCryptPasswordEncoder();

    public AuthResponse register(RegisterRequest request) {
        // Verificar se email já existe
        if (userRepository.existsByEmailIgnoreCase(request.getEmail().trim())) {
            return new AuthResponse(false, "Email já cadastrado");
        }

        // Criar novo usuário
        User user = new User();
        user.setName(request.getName().trim());
        user.setEmail(request.getEmail().toLowerCase().trim());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setPhone(request.getPhone() != null ? request.getPhone() : "");
        user.setRole("customer");

        User savedUser = userRepository.save(user);
        return new AuthResponse(true, convertToDTO(savedUser), null);
    }

    public AuthResponse login(LoginRequest request) {
        Optional<User> userOpt = userRepository.findByEmailIgnoreCase(request.getEmail().trim());
        
        if (userOpt.isEmpty()) {
            return new AuthResponse(false, "Email ou senha incorretos");
        }

        User user = userOpt.get();
        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            return new AuthResponse(false, "Email ou senha incorretos");
        }

        return new AuthResponse(true, convertToDTO(user), null);
    }

    public UserDTO convertToDTO(User user) {
        UserDTO dto = new UserDTO();
        dto.setId(user.getId());
        dto.setName(user.getName());
        dto.setEmail(user.getEmail());
        dto.setPhone(user.getPhone());
        dto.setCpf(user.getCpf());
        dto.setBirthdate(user.getBirthdate());
        dto.setProfileImage(user.getProfileImage());
        dto.setRole(user.getRole());
        return dto;
    }
}
