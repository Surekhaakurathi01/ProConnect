package com.proconnect.controller;

import com.proconnect.exception.ApiException;
import com.proconnect.model.PortfolioItem;
import com.proconnect.model.Professional;
import com.proconnect.model.User;
import com.proconnect.repository.PortfolioItemRepository;
import com.proconnect.repository.ProfessionalRepository;
import com.proconnect.security.AuthContext;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/portfolio")
public class PortfolioController {
    private final PortfolioItemRepository portfolioRepo;
    private final ProfessionalRepository proRepo;

    public PortfolioController(PortfolioItemRepository portfolioRepo, ProfessionalRepository proRepo) {
        this.portfolioRepo = portfolioRepo;
        this.proRepo = proRepo;
    }

    @GetMapping
    public Map<String, Object> list(@RequestParam(required = false) Long professionalId) {
        List<PortfolioItem> items = professionalId != null
                ? portfolioRepo.findByProfessionalIdOrderByCreatedAtDesc(professionalId)
                : portfolioRepo.findAllByOrderByCreatedAtDesc();
        return Map.of("portfolio", items);
    }

    @PostMapping
    public ResponseEntity<Map<String, Object>> create(@RequestBody Map<String, Object> body, HttpServletRequest request) {
        User current = AuthContext.requireRole(request, "professional", "admin");
        String title = str(body.get("title"));
        String description = str(body.get("description"));
        String image = str(body.get("image"));
        if (image.isEmpty()) {
            image = "https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=800&q=80";
        }
        if (title.isEmpty()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Title is required.");
        }

        Long proId = body.get("professional_id") == null ? null : Long.parseLong(String.valueOf(body.get("professional_id")));
        if ("professional".equals(current.getRole())) {
            Professional pro = proRepo.findByUserIdOrEmailIgnoreCase(current.getId(), current.getEmail())
                    .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Professional profile not found."));
            proId = pro.getId();
        }
        if (proId == null) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "professional_id is required.");
        }

        PortfolioItem item = portfolioRepo.save(new PortfolioItem(proId, title, description, image));
        return ResponseEntity.status(HttpStatus.CREATED).body(Map.of("item", item));
    }

    @DeleteMapping("/{id}")
    public Map<String, Object> delete(@PathVariable Long id, HttpServletRequest request) {
        User current = AuthContext.requireRole(request, "professional", "admin");
        PortfolioItem item = portfolioRepo.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Portfolio item not found"));

        if ("professional".equals(current.getRole())) {
            Professional pro = proRepo.findByUserIdOrEmailIgnoreCase(current.getId(), current.getEmail()).orElse(null);
            if (pro == null || !pro.getId().equals(item.getProfessionalId())) {
                throw new ApiException(HttpStatus.FORBIDDEN, "Forbidden");
            }
        }
        portfolioRepo.deleteById(id);
        return Map.of("success", true, "id", id);
    }

    private static String str(Object o) {
        return o == null ? "" : String.valueOf(o).trim();
    }
}
