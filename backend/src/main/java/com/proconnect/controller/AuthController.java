package com.proconnect.controller;

import com.proconnect.exception.ApiException;
import com.proconnect.model.Professional;
import com.proconnect.model.User;
import com.proconnect.repository.ProfessionalRepository;
import com.proconnect.repository.UserRepository;
import com.proconnect.security.AuthContext;
import com.proconnect.security.JwtService;
import com.proconnect.security.PasswordService;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
    private static final Set<String> VALID_ROLES = Set.of("user", "professional", "admin", "customer-support");

    private final UserRepository userRepo;
    private final ProfessionalRepository proRepo;
    private final PasswordService passwordService;
    private final JwtService jwtService;

    public AuthController(UserRepository userRepo, ProfessionalRepository proRepo,
                          PasswordService passwordService, JwtService jwtService) {
        this.userRepo = userRepo;
        this.proRepo = proRepo;
        this.passwordService = passwordService;
        this.jwtService = jwtService;
    }

    @PostMapping("/signup")
    public ResponseEntity<Map<String, Object>> signup(@RequestBody Map<String, Object> body) {
        String name = str(body.get("name"));
        String email = str(body.get("email")).toLowerCase();
        String password = body.get("password") == null ? "" : String.valueOf(body.get("password"));
        String requestedRole = str(body.get("role"));
        String role = VALID_ROLES.contains(requestedRole) ? requestedRole : "user";
        String phone = str(body.get("phone"));

        if (name.isEmpty() || email.isEmpty() || password.isEmpty()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Name, email, and password are required.");
        }
        if (password.length() < 6) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Password must be at least 6 characters.");
        }
        if (userRepo.existsByEmailIgnoreCase(email)) {
            throw new ApiException(HttpStatus.CONFLICT, "An account with this email already exists.");
        }

        User user = userRepo.save(new User(name, email, passwordService.hash(password), role, phone));

        if ("professional".equals(role)) {
            Optional<Professional> existingPro = proRepo.findByEmailIgnoreCase(email);
            if (existingPro.isEmpty()) {
                proRepo.save(new Professional(
                        user.getId(),
                        name,
                        email,
                        defaultIfBlank(str(body.get("profession")), "Consultant"),
                        defaultIfBlank(str(body.get("qualification")), "Verified"),
                        defaultIfBlank(str(body.get("experience")), "1 year"),
                        defaultIfBlank(str(body.get("price")), "₹1000/session"),
                        4.8,
                        phone,
                        "https://randomuser.me/api/portraits/lego/1.jpg"
                ));
            } else {
                Professional pro = existingPro.get();
                pro.setUserId(user.getId());
                proRepo.save(pro);
            }
        }

        String token = jwtService.generateToken(user);
        return ResponseEntity.status(HttpStatus.CREATED).body(Map.of("token", token, "user", user));
    }

    @PostMapping("/login")
    public Map<String, Object> login(@RequestBody Map<String, Object> body) {
        String email = str(body.get("email")).toLowerCase();
        String password = body.get("password") == null ? "" : String.valueOf(body.get("password"));
        String requestedRole = str(body.get("role"));

        if (email.isEmpty() || password.isEmpty()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Email and password are required.");
        }

        User user = userRepo.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Invalid email or password."));

        if (!passwordService.matches(password, user.getPasswordHash())) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Invalid email or password.");
        }

        if (!requestedRole.isEmpty() && VALID_ROLES.contains(requestedRole) && !user.getRole().equals(requestedRole)) {
            throw new ApiException(HttpStatus.FORBIDDEN,
                    "This account is registered as \"" + user.getRole() + "\", not \"" + requestedRole + "\".");
        }

        String token = jwtService.generateToken(user);
        return Map.of("token", token, "user", user);
    }

    @GetMapping("/me")
    public Map<String, Object> me(HttpServletRequest request) {
        User user = AuthContext.requireUser(request);
        Professional professional = null;
        if ("professional".equals(user.getRole())) {
            professional = proRepo.findByUserIdOrEmailIgnoreCase(user.getId(), user.getEmail()).orElse(null);
        }
        Map<String, Object> res = new HashMap<>();
        res.put("user", user);
        res.put("professional", professional);
        return res;
    }

    private static String str(Object o) {
        return o == null ? "" : String.valueOf(o).trim();
    }

    private static String defaultIfBlank(String val, String fallback) {
        return val.isBlank() ? fallback : val;
    }
}
