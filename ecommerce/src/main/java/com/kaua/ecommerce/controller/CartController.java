package com.kaua.ecommerce.controller;

import com.kaua.ecommerce.dto.CartRequest;
import com.kaua.ecommerce.entity.Cart;
import com.kaua.ecommerce.entity.CartItem;
import com.kaua.ecommerce.repository.CartRepository;
import com.kaua.ecommerce.repository.CartItemRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/cart")
@CrossOrigin(origins = "*")
public class CartController {

    @Autowired
    private CartRepository cartRepository;

    @Autowired
    private CartItemRepository cartItemRepository;

    @GetMapping("/{userId}")
    public ResponseEntity<?> getCart(@PathVariable Long userId) {
        try {
            Cart cart = cartRepository.findByUserId(userId).orElse(null);
            
            if (cart == null) {
                return ResponseEntity.ok(new HashMap<>());
            }

            // Converter para formato { productId: quantity }
            Map<String, Integer> cartItems = new HashMap<>();
            if (cart.getItems() != null) {
                for (CartItem item : cart.getItems()) {
                    if (item != null && item.getProductId() != null) {
                        cartItems.put(String.valueOf(item.getProductId()), item.getQuantity());
                    }
                }
            }

            return ResponseEntity.ok(cartItems);
        } catch (Exception e) {
            e.printStackTrace();
            Map<String, Object> errorResponse = new HashMap<>();
            errorResponse.put("error", "Erro ao buscar carrinho");
            errorResponse.put("message", e.getMessage() != null ? e.getMessage() : "Erro desconhecido");
            errorResponse.put("status", 500);
            if (e.getCause() != null) {
                errorResponse.put("cause", e.getCause().getMessage());
            }
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(errorResponse);
        }
    }

    @PostMapping("/{userId}")
    @Transactional(rollbackFor = Exception.class)
    public ResponseEntity<?> updateCart(@PathVariable Long userId, @RequestBody CartRequest request) {
        try {
            if (request == null) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                        .body(Map.of("error", "Requisição inválida", "status", 400));
            }

            Cart cart = cartRepository.findByUserId(userId).orElse(null);
            
            if (cart == null) {
                cart = new Cart();
                cart.setUserId(userId);
                cart.setItems(new java.util.ArrayList<>());
                cart = cartRepository.save(cart);
            }

            // Garantir que a lista está inicializada
            if (cart.getItems() == null) {
                cart.setItems(new java.util.ArrayList<>());
            }

            // Limpar itens existentes (orphanRemoval vai remover do banco automaticamente)
            cart.getItems().clear();
            
            // Flush para garantir que os itens sejam removidos do banco antes de adicionar novos
            cartRepository.flush();

            // Adicionar novos itens
            if (request.getItems() != null && !request.getItems().isEmpty()) {
                for (Map.Entry<String, Object> entry : request.getItems().entrySet()) {
                    try {
                        Long productId = Long.parseLong(entry.getKey());
                        Integer quantity;
                        
                        // Lidar com diferentes formatos de quantity
                        if (entry.getValue() instanceof Map) {
                            @SuppressWarnings("unchecked")
                            Map<String, Object> itemData = (Map<String, Object>) entry.getValue();
                            quantity = itemData.get("quantity") != null ? 
                                    ((Number) itemData.get("quantity")).intValue() : 1;
                        } else if (entry.getValue() instanceof Number) {
                            quantity = ((Number) entry.getValue()).intValue();
                        } else {
                            continue; // Pular itens inválidos
                        }

                        if (quantity > 0) {
                            CartItem item = new CartItem();
                            item.setCart(cart);
                            item.setProductId(productId);
                            item.setQuantity(quantity);
                            cart.getItems().add(item);
                        }
                    } catch (NumberFormatException e) {
                        // Pular itens com IDs inválidos
                        continue;
                    }
                }
            }

            // Salvar o carrinho (o cascade vai cuidar dos itens)
            cartRepository.save(cart);
            return ResponseEntity.ok(Map.of("message", "Carrinho atualizado com sucesso", "items", request.getItems() != null ? request.getItems() : new HashMap<>()));
        } catch (Exception e) {
            e.printStackTrace();
            Map<String, Object> errorResponse = new HashMap<>();
            errorResponse.put("error", "Erro ao atualizar carrinho");
            errorResponse.put("message", e.getMessage() != null ? e.getMessage() : "Erro desconhecido");
            errorResponse.put("status", 500);
            if (e.getCause() != null) {
                errorResponse.put("cause", e.getCause().getMessage());
            }
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(errorResponse);
        }
    }

    @DeleteMapping("/{userId}")
    @Transactional(rollbackFor = Exception.class)
    public ResponseEntity<?> clearCart(@PathVariable Long userId) {
        try {
            Cart cart = cartRepository.findByUserId(userId).orElse(null);
            
            if (cart != null) {
                // Garantir que a lista está inicializada
                if (cart.getItems() == null) {
                    cart.setItems(new java.util.ArrayList<>());
                } else {
                    // Limpar itens (orphanRemoval vai remover do banco automaticamente)
                    cart.getItems().clear();
                }
                // Salvar o carrinho (o cascade vai cuidar dos itens)
                cartRepository.save(cart);
            }

            return ResponseEntity.ok(Map.of("message", "Carrinho limpo com sucesso"));
        } catch (Exception e) {
            e.printStackTrace();
            Map<String, Object> errorResponse = new HashMap<>();
            errorResponse.put("error", "Erro ao limpar carrinho");
            errorResponse.put("message", e.getMessage() != null ? e.getMessage() : "Erro desconhecido");
            errorResponse.put("status", 500);
            if (e.getCause() != null) {
                errorResponse.put("cause", e.getCause().getMessage());
            }
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(errorResponse);
        }
    }
}
