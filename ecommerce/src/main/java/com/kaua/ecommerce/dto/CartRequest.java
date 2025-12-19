package com.kaua.ecommerce.dto;

import lombok.Data;
import java.util.Map;

@Data
public class CartRequest {
    private Map<String, Object> items;
}
