package com.proconnect.controller;

import com.proconnect.exception.ApiException;
import com.proconnect.model.Booking;
import com.proconnect.model.Professional;
import com.proconnect.model.User;
import com.proconnect.repository.BookingRepository;
import com.proconnect.repository.ProfessionalRepository;
import com.proconnect.security.AuthContext;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.Set;

@RestController
@RequestMapping("/api/bookings")
public class BookingController {
    private static final Set<String> VALID_STATUSES = Set.of("Pending", "Confirmed", "Completed", "Cancelled");

    private final BookingRepository bookingRepo;
    private final ProfessionalRepository proRepo;

    public BookingController(BookingRepository bookingRepo, ProfessionalRepository proRepo) {
        this.bookingRepo = bookingRepo;
        this.proRepo = proRepo;
    }

    @GetMapping
    public Map<String, Object> list(HttpServletRequest request) {
        User user = AuthContext.requireUser(request);
        List<Booking> rows;
        if ("admin".equals(user.getRole()) || "customer-support".equals(user.getRole())) {
            rows = bookingRepo.findAllByOrderByCreatedAtDescIdDesc();
        } else if ("professional".equals(user.getRole())) {
            Professional pro = proRepo.findByUserIdOrEmailIgnoreCase(user.getId(), user.getEmail()).orElse(null);
            if (pro != null) {
                rows = bookingRepo.findByProfessionalIdOrProfessionalNameIgnoreCaseOrderByDateAscTimeAsc(pro.getId(), pro.getName());
            } else {
                rows = bookingRepo.findByProfessionalNameIgnoreCaseOrderByDateAscTimeAsc(user.getName());
            }
        } else {
            rows = bookingRepo.findByUserIdOrUserEmailIgnoreCaseOrderByCreatedAtDescIdDesc(user.getId(), user.getEmail());
        }
        return Map.of("bookings", rows);
    }

    @PostMapping
    public ResponseEntity<Map<String, Object>> create(@RequestBody Map<String, Object> body, HttpServletRequest request) {
        User user = AuthContext.optionalUser(request);
        String userName = firstNonBlank(body.get("user_name"), body.get("name"), user != null ? user.getName() : "");
        String userEmail = firstNonBlank(body.get("user_email"), body.get("email"), user != null ? user.getEmail() : "").toLowerCase();
        String proNameInput = firstNonBlank(body.get("professional_name"), body.get("professionalName"), "");
        Long proIdInput = parseLong(body.get("professional_id") != null ? body.get("professional_id") : body.get("professionalId"));
        String date = str(body.get("date"));
        String time = str(body.get("time"));
        String paymentMethod = firstNonBlank(body.get("payment_method"), body.get("paymentMethod"), "");
        String notes = str(body.get("notes"));

        if (userName.isEmpty() || userEmail.isEmpty() || (proNameInput.isEmpty() && proIdInput == null)
                || date.isEmpty() || time.isEmpty() || paymentMethod.isEmpty()) {
            throw new ApiException(HttpStatus.BAD_REQUEST,
                    "Name, email, professional, date, time, and payment method are required.");
        }

        Professional pro = null;
        if (proIdInput != null) {
            pro = proRepo.findById(proIdInput).orElse(null);
        }
        if (pro == null && !proNameInput.isEmpty()) {
            pro = proRepo.findByNameIgnoreCase(proNameInput).orElse(null);
        }

        String paymentStatus = "Cash on Visit".equals(paymentMethod) ? "Pending" : "Paid (Demo)";
        String resolvedProName = pro != null ? pro.getName() : proNameInput;

        Booking booking = bookingRepo.save(new Booking(
                user != null ? user.getId() : null,
                pro != null ? pro.getId() : null,
                userName,
                userEmail,
                resolvedProName,
                date,
                time,
                paymentMethod,
                paymentStatus,
                notes,
                "Pending"
        ));

        return ResponseEntity.status(HttpStatus.CREATED).body(Map.of("booking", booking));
    }

    @PatchMapping("/{id}/status")
    public Map<String, Object> updateStatus(@PathVariable Long id, @RequestBody Map<String, Object> body, HttpServletRequest request) {
        User current = AuthContext.requireUser(request);
        String status = str(body.get("status"));

        if (!VALID_STATUSES.contains(status)) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Status must be one of: Pending, Confirmed, Completed, Cancelled");
        }

        Booking booking = bookingRepo.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Booking not found"));

        boolean isAdmin = "admin".equals(current.getRole());
        boolean isOwner = (booking.getUserId() != null && booking.getUserId().equals(current.getId()))
                || booking.getUserEmail().equalsIgnoreCase(current.getEmail());
        boolean isAssignedPro = false;
        if ("professional".equals(current.getRole())) {
            Professional pro = proRepo.findByUserIdOrEmailIgnoreCase(current.getId(), current.getEmail()).orElse(null);
            String proName = pro != null ? pro.getName() : current.getName();
            isAssignedPro = (pro != null && pro.getId().equals(booking.getProfessionalId()))
                    || booking.getProfessionalName().equalsIgnoreCase(proName);
        }

        if (!isAdmin && !isAssignedPro && !(isOwner && "Cancelled".equals(status))) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Not authorized to update this booking status");
        }

        booking.setStatus(status);
        return Map.of("booking", bookingRepo.save(booking));
    }

    @DeleteMapping("/{id}")
    public Map<String, Object> delete(@PathVariable Long id, HttpServletRequest request) {
        User current = AuthContext.requireUser(request);
        Booking booking = bookingRepo.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Booking not found"));
        boolean isOwner = (booking.getUserId() != null && booking.getUserId().equals(current.getId()))
                || booking.getUserEmail().equalsIgnoreCase(current.getEmail());
        if (!"admin".equals(current.getRole()) && !isOwner) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Forbidden");
        }
        bookingRepo.deleteById(id);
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

    private static Long parseLong(Object o) {
        if (o == null) return null;
        try {
            return Long.parseLong(String.valueOf(o).trim());
        } catch (NumberFormatException e) {
            return null;
        }
    }
}
