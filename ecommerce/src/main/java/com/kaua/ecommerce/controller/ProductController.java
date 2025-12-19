package com.kaua.ecommerce.controller;

import com.kaua.ecommerce.dto.ProductDTO;
import com.kaua.ecommerce.entity.Product;
import com.kaua.ecommerce.entity.ProductImage;
import com.kaua.ecommerce.entity.ProductVideo;
import com.kaua.ecommerce.repository.ProductRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/products")
@CrossOrigin(origins = "*")
public class ProductController {

    @Autowired
    private ProductRepository productRepository;

    @GetMapping
    public ResponseEntity<?> getAllProducts() {
        try {
            List<Product> products = productRepository.findAll();
            if (products == null) {
                return ResponseEntity.ok(new java.util.ArrayList<>());
            }
            List<ProductDTO> productDTOs = products.stream()
                    .filter(product -> product != null)
                    .map(this::convertToDTOWithoutRelations)
                    .filter(dto -> dto != null)
                    .collect(Collectors.toList());
            return ResponseEntity.ok(productDTOs);
        } catch (Exception e) {
            e.printStackTrace();
            Map<String, Object> errorResponse = new HashMap<>();
            errorResponse.put("error", "Erro ao buscar produtos");
            errorResponse.put("message", e.getMessage() != null ? e.getMessage() : "Erro desconhecido");
            errorResponse.put("status", 500);
            if (e.getCause() != null) {
                errorResponse.put("cause", e.getCause().getMessage());
            }
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(errorResponse);
        }
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getProductById(@PathVariable Long id) {
        try {
            return productRepository.findById(id)
                    .<ResponseEntity<?>>map(product -> ResponseEntity.ok(convertToDTO(product)))
                    .orElseGet(() -> ResponseEntity.status(HttpStatus.NOT_FOUND)
                            .body(Map.of("error", "Produto não encontrado", "status", 404)));
        } catch (Exception e) {
            e.printStackTrace();
            Map<String, Object> errorResponse = new HashMap<>();
            errorResponse.put("error", "Erro ao buscar produto");
            errorResponse.put("message", e.getMessage() != null ? e.getMessage() : "Erro desconhecido");
            errorResponse.put("status", 500);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(errorResponse);
        }
    }

    @PostMapping
    public ResponseEntity<?> createProduct(@RequestBody ProductDTO productDTO) {
        try {
            if (productDTO == null || productDTO.getName() == null || productDTO.getPrice() == null) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                        .body(Map.of("error", "Nome e preço são obrigatórios", "status", 400));
            }

            Product product = new Product();
            product.setName(productDTO.getName());
            product.setDescription(productDTO.getDescription());
            product.setPrice(productDTO.getPrice());
            product.setImage(productDTO.getImage());
            product.setCategory(productDTO.getCategory());
            product.setStock(productDTO.getStock() != null ? productDTO.getStock().intValue() : 0);
            product.setFeatured(productDTO.getFeatured() != null && productDTO.getFeatured());
            product.setDiscount(productDTO.getDiscount() != null ? productDTO.getDiscount().doubleValue() : 0.0);

            // Adicionar imagens
            if (productDTO.getImages() != null) {
                for (Map.Entry<String, String> entry : productDTO.getImages().entrySet()) {
                    if (entry.getValue() != null) {
                        ProductImage image = new ProductImage();
                        image.setProduct(product);
                        image.setImageUrl(entry.getValue());
                        try {
                            image.setDisplayOrder(Integer.valueOf(entry.getKey()));
                        } catch (NumberFormatException e) {
                            image.setDisplayOrder(0);
                        }
                        if (product.getImages() == null) {
                            product.setImages(new java.util.ArrayList<>());
                        }
                        product.getImages().add(image);
                    }
                }
            }

            // Adicionar vídeos
            if (productDTO.getVideos() != null) {
                for (Map.Entry<String, String> entry : productDTO.getVideos().entrySet()) {
                    if (entry.getValue() != null) {
                        ProductVideo video = new ProductVideo();
                        video.setProduct(product);
                        video.setVideoUrl(entry.getValue());
                        try {
                            video.setDisplayOrder(Integer.valueOf(entry.getKey()));
                        } catch (NumberFormatException e) {
                            video.setDisplayOrder(0);
                        }
                        if (product.getVideos() == null) {
                            product.setVideos(new java.util.ArrayList<>());
                        }
                        product.getVideos().add(video);
                    }
                }
            }

            Product savedProduct = productRepository.save(product);
            return ResponseEntity.status(HttpStatus.CREATED).body(convertToDTO(savedProduct));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Erro ao criar produto", "message", e.getMessage(), "status", 500));
        }
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updateProduct(@PathVariable Long id, @RequestBody ProductDTO productDTO) {
        try {
            var productOpt = productRepository.findById(id);
            if (productOpt.isEmpty()) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(Map.of("error", "Produto não encontrado", "status", 404));
            }
            
            Product product = productOpt.get();
            if (productDTO != null) {
                if (productDTO.getName() != null) product.setName(productDTO.getName());
                if (productDTO.getDescription() != null) product.setDescription(productDTO.getDescription());
                if (productDTO.getPrice() != null) product.setPrice(productDTO.getPrice());
                if (productDTO.getImage() != null) product.setImage(productDTO.getImage());
                if (productDTO.getCategory() != null) product.setCategory(productDTO.getCategory());
                if (productDTO.getStock() != null) product.setStock(productDTO.getStock());
                if (productDTO.getFeatured() != null) product.setFeatured(productDTO.getFeatured());
                if (productDTO.getDiscount() != null) product.setDiscount(productDTO.getDiscount());

                // Atualizar imagens
                if (productDTO.getImages() != null) {
                    if (product.getImages() != null) {
                        product.getImages().clear();
                    }
                    for (Map.Entry<String, String> entry : productDTO.getImages().entrySet()) {
                        if (entry.getValue() != null) {
                            ProductImage image = new ProductImage();
                            image.setProduct(product);
                            image.setImageUrl(entry.getValue());
                            try {
                                image.setDisplayOrder(Integer.valueOf(entry.getKey()));
                            } catch (NumberFormatException e) {
                                image.setDisplayOrder(0);
                            }
                            if (product.getImages() == null) {
                                product.setImages(new java.util.ArrayList<>());
                            }
                            product.getImages().add(image);
                        }
                    }
                }

                // Atualizar vídeos
                if (productDTO.getVideos() != null) {
                    if (product.getVideos() != null) {
                        product.getVideos().clear();
                    }
                    for (Map.Entry<String, String> entry : productDTO.getVideos().entrySet()) {
                        if (entry.getValue() != null) {
                            ProductVideo video = new ProductVideo();
                            video.setProduct(product);
                            video.setVideoUrl(entry.getValue());
                            try {
                                video.setDisplayOrder(Integer.valueOf(entry.getKey()));
                            } catch (NumberFormatException e) {
                                video.setDisplayOrder(0);
                            }
                            if (product.getVideos() == null) {
                                product.setVideos(new java.util.ArrayList<>());
                            }
                            product.getVideos().add(video);
                        }
                    }
                }
            }

            Product updatedProduct = productRepository.save(product);
            return ResponseEntity.ok(convertToDTO(updatedProduct));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Erro ao atualizar produto", "message", e.getMessage(), "status", 500));
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteProduct(@PathVariable Long id) {
        try {
            if (!productRepository.existsById(id)) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(Map.of("error", "Produto não encontrado", "status", 404));
            }
            productRepository.deleteById(id);
            return ResponseEntity.ok(Map.of("message", "Produto removido com sucesso"));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Erro ao remover produto", "message", e.getMessage(), "status", 500));
        }
    }

    private ProductDTO convertToDTOWithoutRelations(Product product) {
        if (product == null) {
            return null;
        }
        ProductDTO dto = new ProductDTO();
        dto.setId(product.getId());
        dto.setName(product.getName());
        dto.setDescription(product.getDescription());
        dto.setPrice(product.getPrice());
        dto.setImage(product.getImage());
        dto.setCategory(product.getCategory());
        dto.setStock(product.getStock());
        dto.setFeatured(product.getFeatured());
        dto.setDiscount(product.getDiscount());
        dto.setImages(new HashMap<>());
        dto.setVideos(new HashMap<>());
        return dto;
    }

    private ProductDTO convertToDTO(Product product) {
        if (product == null) {
            return null;
        }
        ProductDTO dto = new ProductDTO();
        dto.setId(product.getId());
        dto.setName(product.getName());
        dto.setDescription(product.getDescription());
        dto.setPrice(product.getPrice());
        dto.setImage(product.getImage());
        dto.setCategory(product.getCategory());
        dto.setStock(product.getStock());
        dto.setFeatured(product.getFeatured());
        dto.setDiscount(product.getDiscount());

        // Converter imagens para Map
        Map<String, String> images = new HashMap<>();
        if (product.getImages() != null) {
            for (ProductImage img : product.getImages()) {
                if (img != null && img.getImageUrl() != null) {
                    images.put(String.valueOf(img.getDisplayOrder() != null ? img.getDisplayOrder() : 0), img.getImageUrl());
                }
            }
        }
        dto.setImages(images);

        // Converter vídeos para Map
        Map<String, String> videos = new HashMap<>();
        if (product.getVideos() != null) {
            for (ProductVideo vid : product.getVideos()) {
                if (vid != null && vid.getVideoUrl() != null) {
                    videos.put(String.valueOf(vid.getDisplayOrder() != null ? vid.getDisplayOrder() : 0), vid.getVideoUrl());
                }
            }
        }
        dto.setVideos(videos);

        return dto;
    }
}
