package com.proconnect.repository;

import com.proconnect.model.Professional;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface ProfessionalRepository extends JpaRepository<Professional, Long> {
    Optional<Professional> findByEmailIgnoreCase(String email);
    Optional<Professional> findByNameIgnoreCase(String name);
    Optional<Professional> findByUserIdOrEmailIgnoreCase(Long userId, String email);
    List<Professional> findAllByOrderByIdAsc();
}
