package com.proconnect.security;

import com.proconnect.exception.ApiException;
import com.proconnect.model.User;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.HttpStatus;

import java.util.Arrays;

public final class AuthContext {
    private AuthContext() {}

    public static User optionalUser(HttpServletRequest request) {
        Object attr = request.getAttribute(JwtAuthInterceptor.USER_ATTR);
        return attr instanceof User u ? u : null;
    }

    public static User requireUser(HttpServletRequest request) {
        User user = optionalUser(request);
        if (user == null) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Authentication required");
        }
        return user;
    }

    public static User requireRole(HttpServletRequest request, String... roles) {
        User user = requireUser(request);
        boolean allowed = Arrays.asList(roles).contains(user.getRole());
        if (!allowed) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Forbidden: insufficient permissions");
        }
        return user;
    }
}
