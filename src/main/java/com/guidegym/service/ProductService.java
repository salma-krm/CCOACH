package com.guidegym.service;

import com.guidegym.dto.request.CreateProductRequest;
import com.guidegym.dto.request.UpdateProductRequest;
import com.guidegym.dto.response.ProductResponse;
import com.guidegym.entity.Category;
import com.guidegym.entity.Product;
import com.guidegym.exception.ResourceNotFoundException;
import com.guidegym.entity.Inventory;
import com.guidegym.entity.MovementType;
import com.guidegym.repository.CategoryRepository;
import com.guidegym.repository.InventoryRepository;
import com.guidegym.repository.ProductRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ProductService {

    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;
    private final InventoryRepository inventoryRepository;
    private final InventoryService inventoryService;

    @Transactional
    public ProductResponse createProduct(CreateProductRequest req) {
        Category category = null;
        if (req.getCategoryId() != null) {
            category = categoryRepository.findById(req.getCategoryId())
                    .orElseThrow(() -> new ResourceNotFoundException("Category not found with id: " + req.getCategoryId()));
        }

        Product product = Product.builder()
                .name(req.getName())
                .description(req.getDescription())
                .price(req.getPrice())
                .imageUrl(req.getImageUrl())
                .active(true)
                .category(category)
                .build();

        product = productRepository.save(product);

        // Create inventory record
        int initialQty = req.getInitialStock() != null ? req.getInitialStock() : 0;
        int threshold = req.getLowStockThreshold() != null ? req.getLowStockThreshold() : 5;
        Inventory inventory = Inventory.builder()
                .product(product)
                .quantity(initialQty)
                .reservedQuantity(0)
                .lowStockThreshold(threshold)
                .build();
        inventoryRepository.save(inventory);

        ProductResponse response = mapToProductResponse(product);
        response.setAvailableQuantity(initialQty);
        response.setLowStockThreshold(threshold);
        return response;
    }

    @Transactional(readOnly = true)
    public List<ProductResponse> getAllProducts() {
        List<Product> products = productRepository.findAll();
        List<Long> productIds = products.stream().map(Product::getId).collect(Collectors.toList());
        Map<Long, Inventory> inventoryMap = inventoryRepository.findAllByProductIdIn(productIds)
                .stream().collect(Collectors.toMap(inv -> inv.getProduct().getId(), inv -> inv));
        return products.stream()
                .map(p -> mapToProductResponseWithStock(p, inventoryMap.get(p.getId())))
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<ProductResponse> getActiveProducts() {
        List<Product> products = productRepository.findAllByActive(true);
        List<Long> productIds = products.stream().map(Product::getId).collect(Collectors.toList());
        Map<Long, Inventory> inventoryMap = inventoryRepository.findAllByProductIdIn(productIds)
                .stream().collect(Collectors.toMap(inv -> inv.getProduct().getId(), inv -> inv));
        return products.stream()
                .map(p -> mapToProductResponseWithStock(p, inventoryMap.get(p.getId())))
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public ProductResponse getProductById(Long id) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + id));
        return mapToProductResponse(product);
    }

    @Transactional
    public ProductResponse updateProduct(Long id, UpdateProductRequest req) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + id));

        if (req.getName() != null) {
            product.setName(req.getName());
        }
        if (req.getDescription() != null) {
            product.setDescription(req.getDescription());
        }
        if (req.getPrice() != null) {
            product.setPrice(req.getPrice());
        }
        if (req.getImageUrl() != null) {
            product.setImageUrl(req.getImageUrl());
        }
        if (req.getActive() != null) {
            product.setActive(req.getActive());
        }
        if (req.getCategoryId() != null) {
            Category category = categoryRepository.findById(req.getCategoryId())
                    .orElseThrow(() -> new ResourceNotFoundException("Category not found with id: " + req.getCategoryId()));
            product.setCategory(category);
        }

        product = productRepository.save(product);

        // Update inventory if stock fields provided
        if (req.getStockQuantity() != null || req.getLowStockThreshold() != null) {
            Optional<Inventory> invOpt = inventoryRepository.findByProductId(product.getId());
            Inventory inventory;
            if (invOpt.isPresent()) {
                inventory = invOpt.get();
                if (req.getStockQuantity() != null) {
                    inventory.setQuantity(req.getStockQuantity());
                }
                if (req.getLowStockThreshold() != null) {
                    inventory.setLowStockThreshold(req.getLowStockThreshold());
                }
            } else {
                inventory = Inventory.builder()
                        .product(product)
                        .quantity(req.getStockQuantity() != null ? req.getStockQuantity() : 0)
                        .reservedQuantity(0)
                        .lowStockThreshold(req.getLowStockThreshold() != null ? req.getLowStockThreshold() : 5)
                        .build();
            }
            inventoryRepository.save(inventory);
        }

        Inventory inv = inventoryRepository.findByProductId(product.getId()).orElse(null);
        return mapToProductResponseWithStock(product, inv);
    }

    @Transactional
    public void deleteProduct(Long id) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + id));
        inventoryRepository.findByProductId(id).ifPresent(inventoryRepository::delete);
        productRepository.delete(product);
    }

    private ProductResponse mapToProductResponse(Product product) {
        return ProductResponse.builder()
                .id(product.getId())
                .name(product.getName())
                .description(product.getDescription())
                .price(product.getPrice())
                .imageUrl(product.getImageUrl())
                .active(product.getActive())
                .categoryId(product.getCategory() != null ? product.getCategory().getId() : null)
                .categoryName(product.getCategory() != null ? product.getCategory().getName() : null)
                .createdAt(product.getCreatedAt())
                .build();
    }

    private ProductResponse mapToProductResponseWithStock(Product product, Inventory inventory) {
        ProductResponse response = mapToProductResponse(product);
        if (inventory != null) {
            response.setAvailableQuantity(inventory.getAvailableQuantity());
            response.setLowStockThreshold(inventory.getLowStockThreshold());
        }
        return response;
    }
}
