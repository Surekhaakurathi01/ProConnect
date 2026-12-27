package com.proconnect.repository;

import com.proconnect.model.SupportTicket;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface SupportTicketRepository extends JpaRepository<SupportTicket, Long> {
    List<SupportTicket> findAllByOrderByIdDesc();
    long countByStatus(String status);
}
