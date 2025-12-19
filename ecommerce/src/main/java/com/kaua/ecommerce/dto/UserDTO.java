package com.kaua.ecommerce.dto;

import lombok.Data;

@Data
public class UserDTO {
    private Long id;
    private String name;
    private String email;
    private String phone;
    private String cpf;
    private String birthdate;
    private String profileImage;
    private String role;
}
