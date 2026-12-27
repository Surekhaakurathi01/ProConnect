package com.proconnect.controller;

import com.proconnect.exception.ApiException;
import com.proconnect.model.SupportTicket;
import com.proconnect.model.User;
import com.proconnect.repository.SupportTicketRepository;
import com.proconnect.security.AuthContext;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.Set;

@RestController
@RequestMapping("/api/tickets")
public class TicketController {
    private static final Set<String> VALID_STATUSES = Set.of("Pending", "Resolved");

    private final SupportTicketRepository ticketRepo;

    public TicketController(SupportTicketRepository ticketRepo) {
        this.ticketRepo = ticketRepo;
    }

    @GetMapping
    public Map<String, Object> list(
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String q,
            HttpServletRequest request) {
        User current = AuthContext.requireUser(request);
        boolean isStaff = "customer-support".equals(current.getRole()) || "admin".equals(current.getRole());
        String statusFilter = status == null ? "" : status.trim();
        String query = q == null ? "" : q.trim().toLowerCase();

        List<SupportTicket> tickets = ticketRepo.findAllByOrderByIdDesc().stream()
                .filter(t -> isStaff
                        || (t.getUserId() != null && t.getUserId().equals(current.getId()))
                        || (t.getUserEmail() != null && t.getUserEmail().equalsIgnoreCase(current.getEmail())))
                .filter(t -> statusFilter.isEmpty() || "All".equalsIgnoreCase(statusFilter) || t.getStatus().equalsIgnoreCase(statusFilter))
                .filter(t -> query.isEmpty()
                        || t.getUserName().toLowerCase().contains(query)
                        || t.getIssue().toLowerCase().contains(query))
                .toList();

        return Map.of("tickets", tickets);
    }

    @PostMapping
    public ResponseEntity<Map<String, Object>> create(@RequestBody Map<String, Object> body, HttpServletRequest request) {
        User user = AuthContext.optionalUser(request);
        String userName = firstNonBlank(body.get("user_name"), body.get("user"), user != null ? user.getName() : "");
        String userEmail = firstNonBlank(body.get("user_email"), body.get("email"), user != null ? user.getEmail() : "").toLowerCase();
        String issue = str(body.get("issue"));

        if (userName.isEmpty() || issue.isEmpty()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Name and issue description are required.");
        }

        SupportTicket ticket = ticketRepo.save(new SupportTicket(
                user != null ? user.getId() : null,
                userName,
                userEmail,
                issue,
                "Pending",
                null
        ));
        return ResponseEntity.status(HttpStatus.CREATED).body(Map.of("ticket", ticket));
    }

    @PatchMapping("/{id}/status")
    public Map<String, Object> updateStatus(@PathVariable Long id, @RequestBody Map<String, Object> body, HttpServletRequest request) {
        AuthContext.requireRole(request, "customer-support", "admin");
        String status = str(body.get("status"));
        if (status.isEmpty()) status = "Resolved";
        if (!VALID_STATUSES.contains(status)) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Status must be 'Pending' or 'Resolved'.");
        }

        SupportTicket existing = ticketRepo.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Support ticket not found"));

        existing.setStatus(status);
        String note = str(body.get("resolution_note"));
        if (!note.isEmpty()) existing.setResolutionNote(note);
        existing.setResolvedAt("Resolved".equals(status) ? Instant.now() : null);

        return Map.of("ticket", ticketRepo.save(existing));
    }

    @DeleteMapping("/{id}")
    public Map<String, Object> delete(@PathVariable Long id, HttpServletRequest request) {
        AuthContext.requireRole(request, "customer-support", "admin");
        if (!ticketRepo.existsById(id)) {
            throw new ApiException(HttpStatus.NOT_FOUND, "Support ticket not found");
        }
        ticketRepo.deleteById(id);
        return Map.of("success", true, "id", id);
    }

    private static String str(Object o) {
        return o == null ? "" : String.valueOf(o).trim();
    }

    private static String firstNonBlank(Object a, Object b, String fallback) {
        String s1 = str(a);
        if (!s1.isEmpty()) return s1;
        String s2 = str(b);
        return !s2.isEmpty() ? s2 : fallback;
    }
}
