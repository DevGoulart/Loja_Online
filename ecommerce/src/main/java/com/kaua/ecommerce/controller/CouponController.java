package com.kaua.ecommerce.controller;

import com.kaua.ecommerce.entity.Coupon;
import com.kaua.ecommerce.repository.CouponRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/coupons")
@CrossOrigin(origins = "*")
public class CouponController {

    @Autowired
    private CouponRepository couponRepository;

    @GetMapping
    public ResponseEntity<List<Coupon>> getAllCoupons() {
        List<Coupon> coupons = couponRepository.findAll();
        return ResponseEntity.ok(coupons);
    }

    @GetMapping("/{code}")
    public ResponseEntity<?> getCouponByCode(@PathVariable String code) {
        return couponRepository.findByCodeIgnoreCaseAndActiveTrue(code)
                .<ResponseEntity<?>>map(coupon -> ResponseEntity.ok(coupon))
                .orElseGet(() -> ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(Map.of("error", "Cupom não encontrado ou inativo")));
    }

    @PostMapping
    public ResponseEntity<Coupon> createCoupon(@RequestBody Coupon coupon) {
        coupon.setCode(coupon.getCode().toUpperCase());
        coupon.setUsedCount(0);
        coupon.setActive(true);
        // Define tipo padrão se não fornecido
        if (coupon.getType() == null || coupon.getType().isEmpty()) {
            coupon.setType("fixed");
        }
        Coupon savedCoupon = couponRepository.save(coupon);
        return ResponseEntity.status(HttpStatus.CREATED).body(savedCoupon);
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updateCoupon(@PathVariable Long id, @RequestBody Coupon couponDetails) {
        var couponOpt = couponRepository.findById(id);
        if (couponOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("error", "Cupom não encontrado"));
        }
        
        Coupon coupon = couponOpt.get();
        if (couponDetails.getCode() != null) {
            coupon.setCode(couponDetails.getCode().toUpperCase());
        }
        if (couponDetails.getDiscount() != null) {
            coupon.setDiscount(couponDetails.getDiscount());
        }
        if (couponDetails.getType() != null) {
            coupon.setType(couponDetails.getType());
        }
        if (couponDetails.getDescription() != null) {
            coupon.setDescription(couponDetails.getDescription());
        }
        if (couponDetails.getExpiryDate() != null) {
            coupon.setExpiryDate(couponDetails.getExpiryDate());
        }
        if (couponDetails.getUsageLimit() != null) {
            coupon.setUsageLimit(couponDetails.getUsageLimit());
        }
        if (couponDetails.getActive() != null) {
            coupon.setActive(couponDetails.getActive());
        }
        Coupon updatedCoupon = couponRepository.save(coupon);
        return ResponseEntity.ok(updatedCoupon);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteCoupon(@PathVariable Long id) {
        if (!couponRepository.existsById(id)) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("error", "Cupom não encontrado"));
        }
        couponRepository.deleteById(id);
        return ResponseEntity.ok(Map.of("message", "Cupom deletado com sucesso"));
    }
}
