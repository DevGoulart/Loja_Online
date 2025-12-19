package com.kaua.ecommerce.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import com.fasterxml.jackson.annotation.JsonIgnore;

@Entity
@Table(name = "cart_items")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class CartItem {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "\"cartId\"", nullable = false)
    @JsonIgnore
    private Cart cart;

    @Column(name = "\"productId\"", nullable = false)
    private Long productId;

    @Column(nullable = false)
    private Integer quantity;
}
