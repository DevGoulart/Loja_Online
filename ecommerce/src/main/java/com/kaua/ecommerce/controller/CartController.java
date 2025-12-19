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
            System.out.println("=== GET CART ===");
            System.out.println("UserId: " + userId);
            
            Cart cart = cartRepository.findByUserId(userId).orElse(null);
            
            if (cart == null) {
                System.out.println("Carrinho não encontrado, retornando vazio");
                return ResponseEntity.ok(new HashMap<>());
            }

            System.out.println("Carrinho encontrado com ID: " + cart.getId());
            System.out.println("Itens no carrinho: " + (cart.getItems() != null ? cart.getItems().size() : "null"));

            // Converter para formato { productId: quantity }
            Map<String, Integer> cartItems = new HashMap<>();
            if (cart.getItems() != null) {
                for (CartItem item : cart.getItems()) {
                    if (item != null && item.getProductId() != null) {
                        cartItems.put(String.valueOf(item.getProductId()), item.getQuantity());
                    }
                }
            }

            System.out.println("Retornando " + cartItems.size() + " itens");
            return ResponseEntity.ok(cartItems);
        } catch (Exception e) {
            System.err.println("=== ERRO AO BUSCAR CARRINHO ===");
            System.err.println("Tipo do erro: " + e.getClass().getName());
            System.err.println("Mensagem: " + e.getMessage());
            if (e.getCause() != null) {
                System.err.println("Causa: " + e.getCause().getMessage());
            }
            e.printStackTrace();
            
            Map<String, Object> errorResponse = new HashMap<>();
            errorResponse.put("error", "Erro ao buscar carrinho");
            errorResponse.put("message", e.getMessage() != null ? e.getMessage() : "Erro desconhecido");
            errorResponse.put("type", e.getClass().getName());
            errorResponse.put("status", 500);
            if (e.getCause() != null) {
                errorResponse.put("cause", e.getCause().getMessage());
            }
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(errorResponse);
        }
    }

    @PostMapping("/{userId}")
    public ResponseEntity<?> updateCart(@PathVariable Long userId, @RequestBody CartRequest request) {
        try {
            System.out.println("=== INÍCIO DO MÉTODO updateCart ===");
            System.out.println("UserId recebido: " + userId);
            System.out.println("Request: " + (request != null ? "não null" : "null"));
            
            if (request == null) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                        .body(Map.of("error", "Requisição inválida", "status", 400));
            }

            // Buscar ou criar carrinho
            Cart cart = cartRepository.findByUserId(userId).orElse(null);
            boolean isNewCart = (cart == null);
            
            if (isNewCart) {
                System.out.println("Criando novo carrinho para userId: " + userId);
                cart = new Cart();
                cart.setUserId(userId);
                cart.setItems(new java.util.ArrayList<>());
            } else {
                System.out.println("Carrinho encontrado com ID: " + cart.getId());
                
                // Limpar itens existentes e fazer flush para garantir delete no banco
                if (cart.getItems() != null && !cart.getItems().isEmpty()) {
                    System.out.println("Limpando " + cart.getItems().size() + " itens existentes...");
                    cart.getItems().clear();
                    // Salvar e fazer flush para garantir que o delete seja executado
                    cart = cartRepository.saveAndFlush(cart);
                    System.out.println("Itens deletados do banco");
                }
            }

            // Garantir que a lista está inicializada
            if (cart.getItems() == null) {
                cart.setItems(new java.util.ArrayList<>());
            }

            // Adicionar novos itens
            int itemsAdded = 0;
            if (request.getItems() != null && !request.getItems().isEmpty()) {
                System.out.println("Adicionando " + request.getItems().size() + " itens ao carrinho...");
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
                            System.out.println("Pulando item com formato inválido: " + entry.getKey());
                            continue;
                        }

                        if (quantity > 0) {
                            CartItem item = new CartItem();
                            item.setCart(cart);
                            item.setProductId(productId);
                            item.setQuantity(quantity);
                            cart.getItems().add(item);
                            itemsAdded++;
                            System.out.println("Item adicionado: productId=" + productId + ", quantity=" + quantity);
                        }
                    } catch (NumberFormatException e) {
                        System.err.println("Erro ao processar item com ID inválido: " + entry.getKey());
                        continue;
                    } catch (Exception e) {
                        System.err.println("Erro ao adicionar item: " + e.getMessage());
                        e.printStackTrace();
                    }
                }
                System.out.println("Total de itens adicionados: " + itemsAdded);
            } else {
                System.out.println("Nenhum item para adicionar (request.getItems() está vazio ou null)");
            }

            // Salvar o carrinho (o cascade e orphanRemoval vão cuidar dos itens)
            System.out.println("Salvando carrinho com " + cart.getItems().size() + " itens...");
            cart = cartRepository.save(cart);
            System.out.println("Carrinho salvo com sucesso");
            
            return ResponseEntity.ok(Map.of(
                "message", "Carrinho atualizado com sucesso", 
                "items", request.getItems() != null ? request.getItems() : new HashMap<>()
            ));
        } catch (Exception e) {
            System.err.println("=== ERRO AO ATUALIZAR CARRINHO ===");
            System.err.println("Tipo do erro: " + e.getClass().getName());
            System.err.println("Mensagem: " + e.getMessage());
            if (e.getCause() != null) {
                System.err.println("Causa: " + e.getCause().getMessage());
                System.err.println("Tipo da causa: " + e.getCause().getClass().getName());
            }
            e.printStackTrace();
            
            Map<String, Object> errorResponse = new HashMap<>();
            errorResponse.put("error", "Erro ao atualizar carrinho");
            errorResponse.put("message", e.getMessage() != null ? e.getMessage() : "Erro desconhecido");
            errorResponse.put("type", e.getClass().getName());
            errorResponse.put("status", 500);
            if (e.getCause() != null) {
                errorResponse.put("cause", e.getCause().getMessage());
                errorResponse.put("causeType", e.getCause().getClass().getName());
            }
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(errorResponse);
        }
    }

    @DeleteMapping("/{userId}")
    public ResponseEntity<?> clearCart(@PathVariable Long userId) {
        try {
            System.out.println("=== INÍCIO DO MÉTODO clearCart ===");
            System.out.println("UserId recebido: " + userId);
            
            Cart cart = cartRepository.findByUserId(userId).orElse(null);
            
            if (cart == null) {
                System.out.println("Carrinho não encontrado para userId: " + userId);
                return ResponseEntity.ok(Map.of("message", "Carrinho já está vazio ou não existe"));
            }
            
            System.out.println("Carrinho encontrado com ID: " + cart.getId());
            System.out.println("Itens no carrinho antes de limpar: " + (cart.getItems() != null ? cart.getItems().size() : "null"));
            
            // Limpar usando orphanRemoval
            if (cart.getItems() != null) {
                cart.getItems().clear();
                cartRepository.save(cart);
                System.out.println("Carrinho limpo com sucesso");
            }

            return ResponseEntity.ok(Map.of("message", "Carrinho limpo com sucesso"));
        } catch (Exception e) {
            System.err.println("=== ERRO AO LIMPAR CARRINHO ===");
            System.err.println("Tipo do erro: " + e.getClass().getName());
            System.err.println("Mensagem: " + e.getMessage());
            if (e.getCause() != null) {
                System.err.println("Causa: " + e.getCause().getMessage());
            }
            e.printStackTrace();
            
            Map<String, Object> errorResponse = new HashMap<>();
            errorResponse.put("error", "Erro ao limpar carrinho");
            errorResponse.put("message", e.getMessage() != null ? e.getMessage() : "Erro desconhecido");
            errorResponse.put("type", e.getClass().getName());
            errorResponse.put("status", 500);
            if (e.getCause() != null) {
                errorResponse.put("cause", e.getCause().getMessage());
            }
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(errorResponse);
        }
    }
}
