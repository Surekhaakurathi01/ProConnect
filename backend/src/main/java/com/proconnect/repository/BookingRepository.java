package com.proconnect.repository;

import com.proconnect.model.Booking;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface BookingRepository extends JpaRepository<Booking, Long> {
    List<Booking> findAllByOrderByCreatedAtDescIdDesc();
    List<Booking> findByUserIdOrUserEmailIgnoreCaseOrderByCreatedAtDescIdDesc(Long userId, String userEmail);
    List<Booking> findByProfessionalIdOrProfessionalNameIgnoreCaseOrderByDateAscTimeAsc(Long professionalId, String professionalName);
    List<Booking> findByProfessionalNameIgnoreCaseOrderByDateAscTimeAsc(String professionalName);
    long countByStatus(String status);
}
