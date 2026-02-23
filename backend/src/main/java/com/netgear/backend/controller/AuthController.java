package com.netgear.backend.controller;

import com.netgear.backend.config.JwtUtil;
import com.netgear.backend.service.AuthService;
import com.netgear.backend.service.JwtBlacklistService;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin
public class AuthController {

    private final AuthService authService;
    private final JwtUtil jwtUtil;
    private final JwtBlacklistService blacklistService;

    public AuthController(AuthService authService,
                          JwtUtil jwtUtil,
                          JwtBlacklistService blacklistService) {
        this.authService = authService;
        this.jwtUtil = jwtUtil;
        this.blacklistService = blacklistService;
    }

    @PostMapping("/register")
    public ResponseEntity<?> register(
            @RequestParam String username,
            @RequestParam String password) {

        try {
            authService.register(username, password, "ROLE_USER");
            return ResponseEntity.ok("User registered successfully");
        } catch (RuntimeException ex) {
            return ResponseEntity.badRequest().body(ex.getMessage());
        }
    }

    @PostMapping("/register/admin")
    public ResponseEntity<?> registerAdmin(
            @RequestParam String username,
            @RequestParam String password) {

        try {
            authService.register(username, password, "ROLE_ADMIN");
            return ResponseEntity.ok("Admin registered successfully");
        } catch (RuntimeException ex) {
            return ResponseEntity.badRequest().body(ex.getMessage());
        }
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(
            @RequestParam String username,
            @RequestParam String password) {

        try {
            String token = authService.login(username, password);
            return ResponseEntity.ok(token);
        } catch (RuntimeException ex) {
            return ResponseEntity
                    .status(401)
                    .body(ex.getMessage());
        }
    }

    @PostMapping("/logout")
    public ResponseEntity<?> logout(HttpServletRequest request) {

        String authHeader = request.getHeader("Authorization");
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            return ResponseEntity.badRequest().body("No token provided");
        }

        String token = authHeader.substring(7);
        long expiry = jwtUtil.getRemainingValidity(token);

        blacklistService.blacklistToken(token, expiry);

        return ResponseEntity.ok("Logged out successfully");
    }
}
