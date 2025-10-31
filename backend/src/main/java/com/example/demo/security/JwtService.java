package com.example.demo.security;

import java.security.Key;
import java.util.Date;

import org.springframework.stereotype.Service;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.SignatureAlgorithm;
import io.jsonwebtoken.security.Keys;

@Service
public class JwtService {

    // Secret key for signing tokens (in production, keep this safe and out of code)
    // private final Key SECRET_KEY = Keys.secretKeyFor(SignatureAlgorithm.HS256);;
    private final Key SECRET_KEY = Keys.secretKeyFor(SignatureAlgorithm.HS256);
    // Token validity: 24 hours
    private final long EXPIRATION_TIME = 24 * 60 * 60 * 1000; // milliseconds

    // Generate a JWT token for a username
    // public String generateToken(String username) {
    // Date now = new Date();
    // Date expiryDate = new Date(now.getTime() + EXPIRATION_TIME);

    // return Jwts.builder()
    // .setSubject(username)
    // .setIssuedAt(now)
    // .setExpiration(expiryDate)
    // .signWith(SignatureAlgorithm.HS256, SECRET_KEY)
    // .compact();
    // }
    public String generateToken(String username, String role) {
        Date now = new Date();
        Date expiryDate = new Date(now.getTime() + EXPIRATION_TIME);

        return Jwts.builder()
                .setSubject(username)
                .claim("role", role) // ✅ include role
                .setIssuedAt(now)
                .setExpiration(expiryDate)
                .signWith(SignatureAlgorithm.HS256, SECRET_KEY)
                .compact();
    }

    public String extractRole(String token) {
        return getClaims(token).get("role", String.class);
    }

    // Extract username (subject) from token
    public String extractUsername(String token) {
        return getClaims(token).getSubject();
    }

    // public void UsernamePasswordAuthenticationToken(String username,
    // String password, List list) {
    // }
    // Check if token is valid and not expired
    public boolean isTokenValid(String token) {
        try {
            Claims claims = getClaims(token);
            return !claims.getExpiration().before(new Date());
        } catch (Exception e) {
            return false;
        }
    }

    // Get claims from token
    private Claims getClaims(String token) {
        return Jwts.parser()
                .setSigningKey(SECRET_KEY)
                .parseClaimsJws(token)
                .getBody();
    }
}
