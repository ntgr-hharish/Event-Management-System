package com.netgear.backend.config;

import io.jsonwebtoken.*;
import io.jsonwebtoken.security.Keys;
import org.springframework.stereotype.Component;

import java.security.Key;
import java.util.Date;

@Component
public class JwtUtil {

    // ⏱ 1 hour
    private static final long EXPIRATION_TIME = 1000 * 60 * 60;

    // 🔐 IMPORTANT: use a FIXED secret key (minimum 256 bits)
    private static final String SECRET =
            "my-super-secret-jwt-key-my-super-secret-jwt-key";

    private static final Key KEY = Keys.hmacShaKeyFor(SECRET.getBytes());

    // 🔑 Generate token
    public String generateToken(String username, String role) {
        return Jwts.builder()
                .setSubject(username)
                .claim("role", role)
                .setIssuedAt(new Date())
                .setExpiration(new Date(System.currentTimeMillis() + EXPIRATION_TIME))
                .signWith(KEY, SignatureAlgorithm.HS256)
                .compact();
    }

    // 📦 Extract all claims
    public Claims extractClaims(String token) {
        return Jwts.parserBuilder()
                .setSigningKey(KEY)
                .build()
                .parseClaimsJws(token)
                .getBody();
    }

    // 👤 Extract username
    public String extractUsername(String token) {
        return extractClaims(token).getSubject();
    }

    // ⏳ Extract expiration
    public Date extractExpiration(String token) {
        return extractClaims(token).getExpiration();
    }

    // ✅ Validate token (expiry + signature)
    public boolean isTokenValid(String token) {
        try {
            extractClaims(token);
            return true;
        } catch (JwtException | IllegalArgumentException e) {
            return false;
        }
    }

    // ⏱ Remaining validity in seconds (for Redis TTL)
    public long getRemainingValidity(String token) {
        Date expiration = extractExpiration(token);
        long remainingMillis = expiration.getTime() - System.currentTimeMillis();
        return Math.max(remainingMillis / 1000, 0);
    }
}
