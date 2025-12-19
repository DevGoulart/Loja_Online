package com.kaua.ecommerce.repository;

import com.kaua.ecommerce.entity.CartItem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface CartItemRepository extends JpaRepository<CartItem, Long> {
    // Removido deleteByCartId pois vamos usar orphanRemoval do JPA
}

