package com.kaua.ecommerce.controller;

import com.kaua.ecommerce.dto.OrderDTO;
import com.kaua.ecommerce.dto.OrderItemDTO;
import com.kaua.ecommerce.entity.Order;
import com.kaua.ecommerce.entity.OrderItem;
import com.kaua.ecommerce.entity.Product;
import com.kaua.ecommerce.repository.OrderRepository;
import com.kaua.ecommerce.repository.ProductRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/orders")
@CrossOrigin(origins = "*")
public class OrderController {

    @Autowired
    private OrderRepository orderRepository;

    @Autowired
    private ProductRepository productRepository;

    @GetMapping
    @Transactional(readOnly = true)
    public ResponseEntity<List<OrderDTO>> getAllOrders() {
        List<Order> orders = orderRepository.findAll();
        // Forçar o carregamento dos itens dentro da transação
        orders.forEach(order -> {
            if (order.getItems() != null) {
                order.getItems().size(); // Força o carregamento lazy
            }
        });
        List<OrderDTO> orderDTOs = orders.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
        return ResponseEntity.ok(orderDTOs);
    }

    @GetMapping("/{id}")
    @Transactional(readOnly = true)
    public ResponseEntity<?> getOrderById(@PathVariable Long id) {
        return orderRepository.findById(id)
                .<ResponseEntity<?>>map(order -> {
                    // Forçar o carregamento dos itens dentro da transação
                    if (order.getItems() != null) {
                        order.getItems().size(); // Força o carregamento lazy
                    }
                    return ResponseEntity.ok(convertToDTO(order));
                })
                .orElseGet(() -> ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(Map.of("error", "Pedido não encontrado")));
    }

    @PostMapping
    public ResponseEntity<?> createOrder(@RequestBody Map<String, Object> request) {
        try {
            if (request == null) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                        .body(Map.of("error", "Requisição inválida", "status", 400));
            }

            Order order = new Order();
            
            // Extrair userId
            Object userIdObj = request.get("userId");
            if (userIdObj == null) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                        .body(Map.of("error", "userId é obrigatório", "status", 400));
            }
            Long userId = userIdObj instanceof Number ? ((Number) userIdObj).longValue() : Long.parseLong(userIdObj.toString());
            order.setUserId(userId);

            // Extrair total
            Object totalObj = request.get("total");
            if (totalObj == null) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                        .body(Map.of("error", "total é obrigatório", "status", 400));
            }
            Double total = totalObj instanceof Number ? ((Number) totalObj).doubleValue() : Double.parseDouble(totalObj.toString());
            order.setTotal(total);

            order.setStatus("pending");
            order.setCreatedAt(java.time.LocalDateTime.now());
            order.setUpdatedAt(java.time.LocalDateTime.now());

            // Extrair paymentMethod
            Object paymentMethodObj = request.get("paymentMethod");
            if (paymentMethodObj != null) {
                order.setPaymentMethod(paymentMethodObj.toString());
            }

            // Extrair shippingAddress (pode vir de customer ou diretamente)
            Object shippingAddressObj = request.get("shippingAddress");
            if (shippingAddressObj == null) {
                // Tentar extrair de customer
                Object customerObj = request.get("customer");
                if (customerObj instanceof Map) {
                    try {
                        @SuppressWarnings("unchecked")
                        Map<String, Object> customer = (Map<String, Object>) customerObj;
                        StringBuilder address = new StringBuilder();
                        if (customer.get("address") != null) {
                            String addr = customer.get("address").toString();
                            address.append(addr != null ? addr : "");
                        }
                        if (customer.get("city") != null) {
                            if (address.length() > 0) address.append(", ");
                            address.append(customer.get("city").toString());
                        }
                        if (customer.get("state") != null) {
                            if (address.length() > 0) address.append(" - ");
                            address.append(customer.get("state").toString());
                        }
                        if (customer.get("zipCode") != null) {
                            if (address.length() > 0) address.append(" CEP: ");
                            address.append(customer.get("zipCode").toString());
                        }
                        order.setShippingAddress(address.length() > 0 ? address.toString() : "Endereço não informado");
                    } catch (Exception e) {
                        order.setShippingAddress("Endereço não informado");
                    }
                } else {
                    order.setShippingAddress("Endereço não informado");
                }
            } else {
                order.setShippingAddress(shippingAddressObj.toString());
            }

            // Garantir que a lista de itens está inicializada
            if (order.getItems() == null) {
                order.setItems(new java.util.ArrayList<>());
            }

            // Adicionar itens do pedido
            Object itemsObj = request.get("items");
            if (itemsObj instanceof List) {
                @SuppressWarnings("unchecked")
                List<Map<String, Object>> items = (List<Map<String, Object>>) itemsObj;
                
                for (Map<String, Object> itemMap : items) {
                    try {
                        OrderItem item = new OrderItem();
                        item.setOrder(order);

                        // Extrair productId
                        Object productIdObj = itemMap.get("productId");
                        if (productIdObj == null) {
                            System.err.println("productId não encontrado no item: " + itemMap);
                            continue;
                        }
                        Long productId = productIdObj instanceof Number ? ((Number) productIdObj).longValue() : Long.parseLong(productIdObj.toString());
                        item.setProductId(productId);
                        System.out.println("ProductId definido: " + productId);

                        // Extrair productName (pode vir como "name" ou "productName")
                        Object nameObj = itemMap.get("productName");
                        if (nameObj == null) {
                            nameObj = itemMap.get("name");
                        }
                        String productName = nameObj != null ? nameObj.toString() : "Produto desconhecido";
                        item.setProductName(productName);
                        System.out.println("ProductName definido: " + productName);

                        // Extrair quantity
                        Object quantityObj = itemMap.get("quantity");
                        if (quantityObj == null) {
                            System.err.println("quantity não encontrado no item: " + itemMap);
                            continue;
                        }
                        Integer quantity = quantityObj instanceof Number ? ((Number) quantityObj).intValue() : Integer.parseInt(quantityObj.toString());
                        item.setQuantity(quantity);
                        System.out.println("Quantity definido: " + quantity);

                        // Extrair price
                        Object priceObj = itemMap.get("price");
                        if (priceObj == null) {
                            System.err.println("price não encontrado no item: " + itemMap);
                            continue;
                        }
                        Double price = priceObj instanceof Number ? ((Number) priceObj).doubleValue() : Double.parseDouble(priceObj.toString());
                        item.setPrice(price);
                        System.out.println("Price definido: " + price);

                        // Verificar se todos os campos obrigatórios estão definidos
                        if (item.getProductId() == null || item.getProductName() == null || item.getQuantity() == null || item.getPrice() == null) {
                            System.err.println("Item incompleto: " + item);
                            continue;
                        }

                        // Verificar valores antes de adicionar
                        System.out.println("=== Valores do OrderItem antes de adicionar ===");
                        System.out.println("ProductId: " + item.getProductId());
                        System.out.println("ProductName: " + item.getProductName());
                        System.out.println("Quantity: " + item.getQuantity());
                        System.out.println("Price: " + item.getPrice());
                        System.out.println("Order: " + (item.getOrder() != null ? "não null" : "null"));
                        
                        order.getItems().add(item);
                        System.out.println("Item adicionado ao pedido. Total de itens: " + order.getItems().size());
                    } catch (Exception e) {
                        // Pular itens inválidos e continuar
                        continue;
                    }
                }
            }

            // Salvar o pedido (o cascade vai cuidar dos itens)
            System.out.println("Salvando pedido com " + order.getItems().size() + " itens");
            System.out.println("Order ID antes de salvar: " + order.getId());
            Order savedOrder = orderRepository.save(order);
            System.out.println("Order ID após salvar: " + savedOrder.getId());
            System.out.println("Itens após salvar: " + (savedOrder.getItems() != null ? savedOrder.getItems().size() : "null"));
            
            // Atualizar estoque após salvar o pedido (em try-catch separado para não afetar o pedido)
            if (savedOrder.getItems() != null && !savedOrder.getItems().isEmpty()) {
                for (OrderItem item : savedOrder.getItems()) {
                    try {
                        Product product = productRepository.findById(item.getProductId()).orElse(null);
                        if (product != null) {
                            int newStock = Math.max(0, product.getStock() - item.getQuantity());
                            product.setStock(newStock);
                            productRepository.save(product);
                        }
                    } catch (Exception stockError) {
                        // Log do erro mas não falha o pedido
                        System.err.println("Erro ao atualizar estoque do produto " + item.getProductId() + ": " + stockError.getMessage());
                    }
                }
            }
            
            return ResponseEntity.status(HttpStatus.CREATED).body(convertToDTO(savedOrder));
        } catch (Exception e) {
            e.printStackTrace();
            Map<String, Object> errorResponse = new HashMap<>();
            errorResponse.put("error", "Erro ao criar pedido");
            errorResponse.put("message", e.getMessage() != null ? e.getMessage() : "Erro desconhecido");
            errorResponse.put("status", 500);
            if (e.getCause() != null) {
                errorResponse.put("cause", e.getCause().getMessage());
            }
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(errorResponse);
        }
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updateOrder(@PathVariable Long id, @RequestBody OrderDTO orderDTO) {
        var orderOpt = orderRepository.findById(id);
        if (orderOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("error", "Pedido não encontrado"));
        }
        
        Order order = orderOpt.get();
        if (orderDTO.getStatus() != null) {
            order.setStatus(orderDTO.getStatus());
        }
        Order updatedOrder = orderRepository.save(order);
        return ResponseEntity.ok(convertToDTO(updatedOrder));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteOrder(@PathVariable Long id) {
        if (!orderRepository.existsById(id)) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("error", "Pedido não encontrado"));
        }
        orderRepository.deleteById(id);
        return ResponseEntity.ok(Map.of("message", "Pedido deletado com sucesso"));
    }

    private OrderDTO convertToDTO(Order order) {
        OrderDTO dto = new OrderDTO();
        dto.setId(order.getId());
        dto.setUserId(order.getUserId());
        dto.setTotal(order.getTotal());
        dto.setStatus(order.getStatus());
        dto.setPaymentMethod(order.getPaymentMethod());
        dto.setShippingAddress(order.getShippingAddress());
        dto.setCreatedAt(order.getCreatedAt());

        // Garantir que os itens estão carregados
        List<OrderItemDTO> itemDTOs = new java.util.ArrayList<>();
        if (order.getItems() != null && !order.getItems().isEmpty()) {
            itemDTOs = order.getItems().stream()
                    .map(item -> {
                        OrderItemDTO itemDTO = new OrderItemDTO();
                        itemDTO.setProductId(item.getProductId());
                        itemDTO.setProductName(item.getProductName());
                        itemDTO.setQuantity(item.getQuantity());
                        itemDTO.setPrice(item.getPrice());
                        return itemDTO;
                    })
                    .collect(Collectors.toList());
        }
        dto.setItems(itemDTOs);

        return dto;
    }
}
