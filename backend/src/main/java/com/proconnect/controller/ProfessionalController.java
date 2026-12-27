package com.proconnect.controller;

import com.proconnect.exception.ApiException;
import com.proconnect.model.PortfolioItem;
import com.proconnect.model.Professional;
import com.proconnect.model.User;
import com.proconnect.repository.PortfolioItemRepository;
import com.proconnect.repository.ProfessionalRepository;
import com.proconnect.repository.UserRepository;
import com.proconnect.security.AuthContext;
import com.proconnect.security.JwtService;
import com.proconnect.security.PasswordService;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;
import java.util.*;

@RestController
@RequestMapping("/api/professionals")
public class ProfessionalController {
    private final ProfessionalRepository proRepo;
    private final PortfolioItemRepository portfolioRepo;
    private final UserRepository userRepo;
    private final PasswordService passwordService;
    private final JwtService jwtService;

    public ProfessionalController(ProfessionalRepository proRepo,
                                  PortfolioItemRepository portfolioRepo,
                                  UserRepository userRepo,
                                  PasswordService passwordService,
                                  JwtService jwtService) {
        this.proRepo = proRepo;
        this.portfolioRepo = portfolioRepo;
        this.userRepo = userRepo;
        this.passwordService = passwordService;
        this.jwtService = jwtService;
    }

    @GetMapping
    public Map<String, Object> list(
            @RequestParam(required = false) String q,
            @RequestParam(required = false) String profession) {
        List<Professional> rows = proRepo.findAllByOrderByIdAsc();
        String query = q == null ? "" : q.trim().toLowerCase();
        String prof = profession == null ? "" : profession.trim().toLowerCase();

        if (!query.isEmpty() || !prof.isEmpty()) {
            rows = rows.stream()
                    .filter(p -> query.isEmpty()
                            || p.getName().toLowerCase().contains(query)
                            || p.getProfession().toLowerCase().contains(query)
                            || (p.getQualification() != null && p.getQualification().toLowerCase().contains(query)))
                    .filter(p -> prof.isEmpty() || p.getProfession().toLowerCase().contains(prof))
                    .sorted(Comparator.comparingDouble((Professional p) -> p.getRating() == null ? 0 : p.getRating())
                            .reversed()
                            .thenComparing(Professional::getName))
                    .toList();
        }
        return Map.of("professionals", rows);
    }

    @GetMapping("/{idOrName}")
    public Map<String, Object> getOne(@PathVariable String idOrName) {
        String raw = URLDecoder.decode(idOrName, StandardCharsets.UTF_8);
        Professional pro = null;
        if (raw.matches("^\\d+$")) {
            pro = proRepo.findById(Long.parseLong(raw)).orElse(null);
        }
        if (pro == null) {
            pro = proRepo.findByNameIgnoreCase(raw).orElse(null);
        }
        if (pro == null) {
            throw new ApiException(HttpStatus.NOT_FOUND, "Professional not found");
        }
        List<PortfolioItem> portfolio = portfolioRepo.findByProfessionalIdOrderByCreatedAtDesc(pro.getId());
        return Map.of("professional", pro, "portfolio", portfolio);
    }

    @PostMapping("/register")
    public ResponseEntity<Map<String, Object>> register(@RequestBody Map<String, Object> body) {
        String name = str(body.get("name"));
        String email = str(body.get("email")).toLowerCase();
        String profession = str(body.get("profession"));
        String qualification = str(body.get("qualification"));
        String rawExp = str(body.get("experience"));
        String experience = rawExp.isEmpty() ? "" : (rawExp.toLowerCase().contains("year") ? rawExp : rawExp + " years");
        String password = body.get("password") == null ? "" : String.valueOf(body.get("password"));
        String price = defaultIfBlank(str(body.get("price")), "₹1000/session");
        String phone = str(body.get("phone"));
        String image = defaultIfBlank(str(body.get("image")), "https://randomuser.me/api/portraits/lego/2.jpg");

        if (name.isEmpty() || email.isEmpty() || profession.isEmpty() || password.isEmpty()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Name, email, profession, and password are required.");
        }
        if (password.length() < 6) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Password must be at least 6 characters.");
        }
        if (userRepo.existsByEmailIgnoreCase(email)) {
            throw new ApiException(HttpStatus.CONFLICT, "An account with this email already exists.");
        }

        User user = userRepo.save(new User(name, email, passwordService.hash(password), "professional", phone));
        Professional pro = proRepo.save(new Professional(user.getId(), name, email, profession, qualification, experience, price, 4.8, phone, image));
        String token = jwtService.generateToken(user);

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(Map.of("token", token, "user", user, "professional", pro));
    }

    @PostMapping
    public ResponseEntity<Map<String, Object>> create(@RequestBody Map<String, Object> body, HttpServletRequest request) {
        AuthContext.requireRole(request, "admin");
        String name = str(body.get("name"));
        String profession = str(body.get("profession"));
        String qualification = str(body.get("qualification"));
        String experience = str(body.get("experience"));
        String price = defaultIfBlank(str(body.get("price")), "₹1000/session");
        String emailRaw = str(body.get("email")).toLowerCase();
        String email = emailRaw.isEmpty() ? null : emailRaw;
        String phone = str(body.get("phone"));
        String image = defaultIfBlank(str(body.get("image")), "https://randomuser.me/api/portraits/lego/5.jpg");

        if (name.isEmpty() || profession.isEmpty()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Name and profession are required.");
        }
        if (email != null && proRepo.findByEmailIgnoreCase(email).isPresent()) {
            throw new ApiException(HttpStatus.CONFLICT, "A professional with this email already exists.");
        }

        Professional pro = proRepo.save(new Professional(null, name, email, profession, qualification, experience, price, 4.8, phone, image));
        return ResponseEntity.status(HttpStatus.CREATED).body(Map.of("professional", pro));
    }

    @PatchMapping("/{id}")
    public Map<String, Object> update(@PathVariable Long id, @RequestBody Map<String, Object> body, HttpServletRequest request) {
        User current = AuthContext.requireUser(request);
        Professional existing = proRepo.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Professional not found"));

        boolean isOwner = (existing.getUserId() != null && existing.getUserId().equals(current.getId()))
                || (existing.getEmail() != null && existing.getEmail().equalsIgnoreCase(current.getEmail()));
        if (!"admin".equals(current.getRole()) && !isOwner) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Forbidden");
        }

        if (body.containsKey("name")) existing.setName(str(body.get("name")));
        if (body.containsKey("profession")) existing.setProfession(str(body.get("profession")));
        if (body.containsKey("qualification")) existing.setQualification(str(body.get("qualification")));
        if (body.containsKey("experience")) existing.setExperience(str(body.get("experience")));
        if (body.containsKey("price")) existing.setPrice(str(body.get("price")));
        if (body.containsKey("phone")) existing.setPhone(str(body.get("phone")));
        if (body.containsKey("image")) existing.setImage(str(body.get("image")));

        return Map.of("professional", proRepo.save(existing));
    }

    @DeleteMapping("/{id}")
    public Map<String, Object> delete(@PathVariable Long id, HttpServletRequest request) {
        AuthContext.requireRole(request, "admin");
        if (!proRepo.existsById(id)) {
            throw new ApiException(HttpStatus.NOT_FOUND, "Professional not found");
        }
        proRepo.deleteById(id);
        return Map.of("success", true, "id", id);
    }

    private static String str(Object o) {
        return o == null ? "" : String.valueOf(o).trim();
    }

    private static String defaultIfBlank(String val, String fallback) {
        return val.isBlank() ? fallback : val;
    }
}
