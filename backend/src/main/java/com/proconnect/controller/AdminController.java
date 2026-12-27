package com.proconnect.controller;

import com.proconnect.repository.*;
import com.proconnect.security.AuthContext;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api/admin")
public class AdminController {
    private final UserRepository userRepo;
    private final ProfessionalRepository proRepo;
    private final BookingRepository bookingRepo;
    private final SupportTicketRepository ticketRepo;

    public AdminController(UserRepository userRepo, ProfessionalRepository proRepo,
                           BookingRepository bookingRepo, SupportTicketRepository ticketRepo) {
        this.userRepo = userRepo;
        this.proRepo = proRepo;
        this.bookingRepo = bookingRepo;
        this.ticketRepo = ticketRepo;
    }

    @GetMapping("/stats")
    public Map<String, Object> stats(HttpServletRequest request) {
        AuthContext.requireRole(request, "admin");
        return Map.of("stats", Map.of(
                "totalUsers", userRepo.count(),
                "totalProfessionals", proRepo.count(),
                "totalBookings", bookingRepo.count(),
                "pendingBookings", bookingRepo.countByStatus("Pending"),
                "openTickets", ticketRepo.countByStatus("Pending")
        ));
    }
}
