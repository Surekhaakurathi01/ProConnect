package com.proconnect.controller;

import com.proconnect.exception.ApiException;
import com.proconnect.model.User;
import com.proconnect.repository.UserRepository;
import com.proconnect.security.AuthContext;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/users")
public class UserController {
    private final UserRepository userRepo;

    public UserController(UserRepository userRepo) {
        this.userRepo = userRepo;
    }

    @GetMapping
    public Map<String, Object> list(HttpServletRequest request) {
        AuthContext.requireRole(request, "admin");
        List<User> users = userRepo.findAll(Sort.by(Sort.Direction.ASC, "id"));
        return Map.of("users", users);
    }

    @DeleteMapping("/{id}")
    public Map<String, Object> delete(@PathVariable Long id, HttpServletRequest request) {
        User current = AuthContext.requireRole(request, "admin");
        if (current.getId().equals(id)) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "You cannot delete your own admin account.");
        }
        if (!userRepo.existsById(id)) {
            throw new ApiException(HttpStatus.NOT_FOUND, "User not found");
        }
        userRepo.deleteById(id);
        return Map.of("success", true, "id", id);
    }
}
