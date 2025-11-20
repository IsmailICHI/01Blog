package com.example.demo.security;

import java.security.Key;
import java.util.Date;

import javax.crypto.spec.SecretKeySpec;

import org.springframework.stereotype.Service;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.SignatureAlgorithm;
// import io.jsonwebtoken.security.Keys;

@Service
public class JwtService {

    // private final Key SECRET_KEY = Keys.secretKeyFor(SignatureAlgorithm.HS256);
    private static final String SECRET = "MySuperSecretKeyThatShouldBeAtLeast32BytesLong123!";
    private final Key SECRET_KEY = new SecretKeySpec(SECRET.getBytes(), SignatureAlgorithm.HS256.getJcaName());
    private final long EXPIRATION_TIME = 24 * 60 * 60 * 1000; // 24h

    // ✅ Generate token with role claim
    public String generateToken(String username, String role) {
        Date now = new Date();
        Date expiryDate = new Date(now.getTime() + EXPIRATION_TIME);

        return Jwts.builder()
                .setSubject(username)
                .claim("role", role)
                .setIssuedAt(now)
                .setExpiration(expiryDate)
                .signWith(SignatureAlgorithm.HS256, SECRET_KEY)
                .compact();
    }

    // ✅ Extract username (subject)
    public String extractUsername(String token) {
        return getClaims(token).getSubject();
    }

    // ✅ Extract role from token
    public String extractRole(String token) {
        return getClaims(token).get("role", String.class);
    }

    // ✅ Check if token is valid (not expired, properly signed)
    public boolean isTokenValid(String token) {
        try {
            Claims claims = getClaims(token);
            return !claims.getExpiration().before(new Date());
        } catch (Exception e) {
            return false;
        }
    }

    // ✅ Helper method to check if user has a specific role
    public boolean hasRole(String token, String roleName) {
        try {
            String role = extractRole(token);
            return role != null && role.equalsIgnoreCase(roleName);
        } catch (Exception e) {
            return false;
        }
    }

    // ✅ Private utility to parse claims
    private Claims getClaims(String token) {
        return Jwts.parser()
                .setSigningKey(SECRET_KEY)
                .parseClaimsJws(token)
                .getBody();
    }
}
