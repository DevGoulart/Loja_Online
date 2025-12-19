package com.kaua.ecommerce.dto;

import lombok.Data;
import java.util.Map;

@Data
public class ProductDTO {
    private Long id;
    private String name;
    private String description;
    private Double price;
    private String image;
    private String category;
    private Integer stock;
    private Boolean featured;
    private Double discount;
    private Map<String, String> images;
    private Map<String, String> videos;
}
