package com.kaua.ecommerce.repository;

import com.kaua.ecommerce.entity.PasswordReset;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.Optional;

@Repository
public interface PasswordResetRepository extends JpaRepository<PasswordReset, Long> {
    Optional<PasswordReset> findByUserIdAndUsedFalse(Long userId);
    Optional<PasswordReset> findByUserIdAndTokenAndUsedFalse(Long userId, String token);
}
