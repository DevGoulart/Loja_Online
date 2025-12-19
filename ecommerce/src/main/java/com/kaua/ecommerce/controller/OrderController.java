package com.kaua.ecommerce.controller;

import com.kaua.ecommerce.dto.OrderDTO;
import com.kaua.ecommerce.dto.OrderItemDTO;
import com.kaua.ecommerce.entity.Order;
import com.kaua.ecommerce.entity.OrderItem;
import com.kaua.ecommerce.entity.Product;
import com.kaua.ecommerce.repository.OrderRepository;
import com.kaua.ecommerce.repository.OrderItemRepository;
import com.kaua.ecommerce.repository.ProductRepository;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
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
    private OrderItemRepository orderItemRepository;

    @Autowired
    private ProductRepository productRepository;
    
    @PersistenceContext
    private EntityManager entityManager;

    @GetMapping
    @Transactional(readOnly = true)
    public ResponseEntity<List<OrderDTO>> getAllOrders() {
        // Usar query customizada que carrega os itens junto
        List<Order> orders = orderRepository.findAllWithItems();
        List<OrderDTO> orderDTOs = orders.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
        return ResponseEntity.ok(orderDTOs);
    }

    @GetMapping("/{id}")
    @Transactional(readOnly = true)
    public ResponseEntity<?> getOrderById(@PathVariable Long id) {
        return orderRepository.findByIdWithItems(id)
                .<ResponseEntity<?>>map(order -> ResponseEntity.ok(convertToDTO(order)))
                .orElseGet(() -> ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(Map.of("error", "Pedido não encontrado")));
    }

    @PostMapping
    @Transactional
    public ResponseEntity<?> createOrder(@RequestBody Map<String, Object> request) {
        try {
            System.out.println("=== INÍCIO DO MÉTODO createOrder ===");
            System.out.println("Request recebido: " + (request != null ? "não null" : "null"));
            if (request != null) {
                System.out.println("Keys do request: " + request.keySet());
                System.out.println("Request completo: " + request);
            }
            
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
            System.out.println("=== INÍCIO DO PROCESSAMENTO DE ITENS ===");
            System.out.println("REQUEST COMPLETO (keys): " + request.keySet());
            Object itemsObj = request.get("items");
            System.out.println("Items recebidos (tipo): " + (itemsObj != null ? itemsObj.getClass().getName() : "null"));
            System.out.println("Items recebidos (valor): " + itemsObj);
            System.out.println("Items recebidos (toString): " + (itemsObj != null ? itemsObj.toString() : "null"));
            
            if (itemsObj == null) {
                System.err.println("ERRO CRÍTICO: items é null no request!");
                System.err.println("Request completo: " + request);
                System.err.println("Todas as keys do request: " + request.keySet());
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                        .body(Map.of("error", "O pedido deve conter itens", "status", 400));
            }
            
            if (!(itemsObj instanceof List)) {
                System.err.println("ERRO CRÍTICO: items não é uma List! Tipo: " + itemsObj.getClass().getName());
                System.err.println("Valor: " + itemsObj);
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                        .body(Map.of("error", "Formato de itens inválido. Deve ser uma lista.", "status", 400));
            }
            
            @SuppressWarnings("unchecked")
            List<Map<String, Object>> itemsList = (List<Map<String, Object>>) itemsObj;
            
            if (itemsList.isEmpty()) {
                System.err.println("ERRO CRÍTICO: A lista de itens está VAZIA!");
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                        .body(Map.of("error", "O pedido deve conter pelo menos um item", "status", 400));
            }
            
            if (itemsList instanceof List) {
                System.out.println("Total de itens na lista recebida: " + itemsList.size());
                
                for (Map<String, Object> itemMap : itemsList) {
                    System.out.println("Processando item: " + itemMap);
                    try {
                        OrderItem item = new OrderItem();
                        // NÃO definir order ainda, pois ainda não foi salvo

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

                        // NÃO definir order ainda, será definido depois de salvar o pedido
                        // Verificar valores antes de adicionar
                        System.out.println("=== Valores do OrderItem antes de adicionar ===");
                        System.out.println("ProductId: " + item.getProductId());
                        System.out.println("ProductName: " + item.getProductName());
                        System.out.println("Quantity: " + item.getQuantity());
                        System.out.println("Price: " + item.getPrice());
                        
                        order.getItems().add(item);
                        System.out.println("Item adicionado ao pedido. Total de itens: " + order.getItems().size());
                    } catch (Exception e) {
                        // Log do erro mas continuar
                        System.err.println("ERRO ao processar item do pedido: " + e.getMessage());
                        e.printStackTrace();
                        continue;
                    }
                }
                System.out.println("=== FIM DO PROCESSAMENTO DE ITENS ===");
                System.out.println("Total final de itens na lista do pedido: " + order.getItems().size());
                if (order.getItems().isEmpty()) {
                    System.err.println("ERRO CRÍTICO: Lista de itens está VAZIA após processamento!");
                    System.err.println("Isso significa que os itens não foram adicionados à lista ou foram perdidos.");
                    return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                            .body(Map.of("error", "Nenhum item válido foi processado", "status", 400));
                }
            }

            // Validar que há itens antes de salvar
            if (order.getItems() == null || order.getItems().isEmpty()) {
                System.err.println("ERRO CRÍTICO: Não há itens no pedido!");
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                        .body(Map.of("error", "O pedido deve conter pelo menos um item", "status", 400));
            }
            
            System.out.println("=== ANTES DE SALVAR ===");
            System.out.println("Total de itens na lista: " + order.getItems().size());
            for (int i = 0; i < order.getItems().size(); i++) {
                var item = order.getItems().get(i);
                System.out.println("Item " + i + ": productId=" + item.getProductId() + ", name=" + item.getProductName() + ", qty=" + item.getQuantity() + ", price=" + item.getPrice());
            }
            
            // Validar todos os itens antes de salvar
            for (OrderItem item : order.getItems()) {
                if (item.getProductId() == null || item.getProductName() == null || 
                    item.getQuantity() == null || item.getPrice() == null) {
                    System.err.println("ERRO: Item incompleto encontrado: " + item);
                    return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                            .body(Map.of("error", "Um ou mais itens estão incompletos", "status", 400));
                }
            }
            
            // Salvar o pedido PRIMEIRO sem os itens para obter o ID
            // Remover temporariamente os itens da lista
            List<OrderItem> tempItems = new java.util.ArrayList<>(order.getItems());
            order.getItems().clear();
            
            System.out.println("Salvando pedido SEM itens para obter ID...");
            Order savedOrder = orderRepository.save(order);
            orderRepository.flush();
            
            System.out.println("Pedido salvo com ID: " + savedOrder.getId());
            
            // Agora salvar os itens explicitamente usando SQL nativo
            // O banco pode ter colunas duplicadas (product_id e "productId"), então inserimos em ambas
            System.out.println("=== SALVANDO ITENS EXPLICITAMENTE COM SQL NATIVO ===");
            Long orderId = savedOrder.getId();
            
            for (int i = 0; i < tempItems.size(); i++) {
                OrderItem originalItem = tempItems.get(i);
                System.out.println("Item " + i + " original:");
                System.out.println("  - productId: " + originalItem.getProductId());
                System.out.println("  - productName: " + originalItem.getProductName());
                System.out.println("  - quantity: " + originalItem.getQuantity());
                System.out.println("  - price: " + originalItem.getPrice());
                
                // Verificar se productId está realmente definido
                if (originalItem.getProductId() == null) {
                    System.err.println("ERRO CRÍTICO: productId é NULL no item " + i + "!");
                    throw new RuntimeException("productId não pode ser null no item " + i);
                }
                
                // Usar SQL nativo que insere em AMBAS as colunas se ambas existirem
                // Isso resolve o problema de colunas duplicadas no banco
                try {
                    // Tentar inserir com ambas as colunas (camelCase e snake_case)
                    // Se uma não existir, o SQLite vai ignorar
                    String sql = "INSERT INTO order_items (\"orderId\", price, \"productId\", \"productName\", quantity, product_id, product_name) VALUES (?, ?, ?, ?, ?, ?, ?)";
                    int rowsAffected = entityManager.createNativeQuery(sql)
                            .setParameter(1, orderId)
                            .setParameter(2, originalItem.getPrice())
                            .setParameter(3, originalItem.getProductId())  // "productId"
                            .setParameter(4, originalItem.getProductName()) // "productName"
                            .setParameter(5, originalItem.getQuantity())
                            .setParameter(6, originalItem.getProductId())   // product_id (duplicado se existir)
                            .setParameter(7, originalItem.getProductName()) // product_name (duplicado se existir)
                            .executeUpdate();
                    System.out.println("Item " + i + " inserido com SQL nativo. Linhas afetadas: " + rowsAffected);
                } catch (Exception e) {
                    System.err.println("Erro ao inserir item " + i + " com SQL nativo: " + e.getMessage());
                    // Se falhar, tentar apenas com camelCase
                    try {
                        String sqlFallback = "INSERT INTO order_items (\"orderId\", price, \"productId\", \"productName\", quantity) VALUES (?, ?, ?, ?, ?)";
                        int rowsAffected = entityManager.createNativeQuery(sqlFallback)
                                .setParameter(1, orderId)
                                .setParameter(2, originalItem.getPrice())
                                .setParameter(3, originalItem.getProductId())
                                .setParameter(4, originalItem.getProductName())
                                .setParameter(5, originalItem.getQuantity())
                                .executeUpdate();
                        System.out.println("Item " + i + " inserido com SQL nativo (fallback camelCase). Linhas afetadas: " + rowsAffected);
                    } catch (Exception e2) {
                        System.err.println("ERRO ao inserir item " + i + " mesmo com fallback!");
                        System.err.println("Erro original: " + e.getMessage());
                        System.err.println("Erro fallback: " + e2.getMessage());
                        throw new RuntimeException("Falha ao inserir item " + i + ": " + e2.getMessage(), e2);
                    }
                }
            }
            
            entityManager.flush();
            System.out.println("Todos os " + tempItems.size() + " itens foram salvos com sucesso usando SQL nativo");
            
            // Limpar o contexto de persistência para forçar o recarregamento
            entityManager.clear();
            
            // Recarregar o pedido para garantir que os itens estejam carregados
            try {
                savedOrder = orderRepository.findByIdWithItems(savedOrder.getId()).orElse(savedOrder);
                System.out.println("=== APÓS RECARREGAR ===");
                System.out.println("Order ID: " + savedOrder.getId());
                System.out.println("Itens após recarregar: " + (savedOrder.getItems() != null ? savedOrder.getItems().size() : "null"));
                if (savedOrder.getItems() != null && !savedOrder.getItems().isEmpty()) {
                    for (OrderItem item : savedOrder.getItems()) {
                        System.out.println("  - Item carregado: productId=" + item.getProductId() + ", name=" + item.getProductName());
                    }
                }
            } catch (Exception e) {
                System.err.println("ERRO ao recarregar pedido: " + e.getMessage());
                e.printStackTrace();
                // Continuar mesmo com erro no recarregamento
            }
            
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
            
            // Converter para DTO com tratamento de erro
            OrderDTO orderDTO;
            try {
                orderDTO = convertToDTO(savedOrder);
                System.out.println("DTO criado com sucesso. Itens no DTO: " + (orderDTO.getItems() != null ? orderDTO.getItems().size() : "null"));
            } catch (Exception e) {
                System.err.println("ERRO ao converter Order para DTO: " + e.getMessage());
                e.printStackTrace();
                // Criar DTO básico mesmo com erro
                orderDTO = new OrderDTO();
                orderDTO.setId(savedOrder.getId());
                orderDTO.setUserId(savedOrder.getUserId());
                orderDTO.setTotal(savedOrder.getTotal());
                orderDTO.setStatus(savedOrder.getStatus());
                orderDTO.setPaymentMethod(savedOrder.getPaymentMethod());
                orderDTO.setShippingAddress(savedOrder.getShippingAddress());
                orderDTO.setCreatedAt(savedOrder.getCreatedAt());
                orderDTO.setItems(new java.util.ArrayList<>());
            }
            
            return ResponseEntity.status(HttpStatus.CREATED).body(orderDTO);
        } catch (Exception e) {
            System.err.println("=== ERRO AO CRIAR PEDIDO ===");
            System.err.println("Tipo do erro: " + e.getClass().getName());
            System.err.println("Mensagem: " + e.getMessage());
            System.err.println("Causa: " + (e.getCause() != null ? e.getCause().getMessage() : "null"));
            if (e.getCause() != null) {
                System.err.println("Stack trace da causa:");
                e.getCause().printStackTrace();
            }
            System.err.println("Stack trace completo:");
            e.printStackTrace();
            
            // Log adicional para debug
            System.err.println("=== DETALHES ADICIONAIS DO ERRO ===");
            if (e instanceof org.springframework.dao.DataIntegrityViolationException) {
                System.err.println("ERRO DE INTEGRIDADE DE DADOS!");
                org.springframework.dao.DataIntegrityViolationException divEx = (org.springframework.dao.DataIntegrityViolationException) e;
                System.err.println("SQL: " + (divEx.getCause() != null ? divEx.getCause().getMessage() : "N/A"));
            }
            if (e instanceof org.hibernate.exception.ConstraintViolationException) {
                System.err.println("ERRO DE CONSTRAINT!");
                org.hibernate.exception.ConstraintViolationException cvEx = (org.hibernate.exception.ConstraintViolationException) e;
                System.err.println("Constraint: " + cvEx.getConstraintName());
                System.err.println("SQL: " + (cvEx.getSQLException() != null ? cvEx.getSQLException().getMessage() : "N/A"));
            }
            
            Map<String, Object> errorResponse = new HashMap<>();
            errorResponse.put("error", "Erro ao criar pedido");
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
        if (order.getItems() != null) {
            // Forçar inicialização da lista se necessário
            try {
                int size = order.getItems().size();
                System.out.println("Order " + order.getId() + " tem " + size + " itens");
                
                itemDTOs = order.getItems().stream()
                        .filter(item -> item != null) // Filtrar itens nulos
                        .map(item -> {
                            OrderItemDTO itemDTO = new OrderItemDTO();
                            itemDTO.setProductId(item.getProductId());
                            itemDTO.setProductName(item.getProductName() != null ? item.getProductName() : "Produto desconhecido");
                            itemDTO.setQuantity(item.getQuantity() != null ? item.getQuantity() : 0);
                            itemDTO.setPrice(item.getPrice() != null ? item.getPrice() : 0.0);
                            System.out.println("Item convertido: " + itemDTO.getProductName() + " x" + itemDTO.getQuantity());
                            return itemDTO;
                        })
                        .collect(Collectors.toList());
            } catch (Exception e) {
                System.err.println("Erro ao converter itens do pedido " + order.getId() + ": " + e.getMessage());
                e.printStackTrace();
            }
        } else {
            System.out.println("Order " + order.getId() + " tem items = null");
        }
        dto.setItems(itemDTOs);
        System.out.println("DTO do pedido " + order.getId() + " tem " + itemDTOs.size() + " itens");

        return dto;
    }
}
