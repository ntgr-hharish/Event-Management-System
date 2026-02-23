package com.netgear.backend.service;

import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Service;

import java.util.concurrent.TimeUnit;

@Service
public class JwtBlacklistService {

    private final StringRedisTemplate redisTemplate;

    public JwtBlacklistService(StringRedisTemplate redisTemplate) {
        this.redisTemplate = redisTemplate;
    }

    // 🚫 Blacklist token until it naturally expires
    public void blacklistToken(String token, long expirySeconds) {
        redisTemplate.opsForValue()
                .set(token, "BLACKLISTED", expirySeconds, TimeUnit.SECONDS);
    }

    // 🔍 Check if token is blacklisted
    public boolean isBlacklisted(String token) {
        return Boolean.TRUE.equals(redisTemplate.hasKey(token));
    }
}
