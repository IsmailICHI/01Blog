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
    public String generateToken(String username) {
        Date now = new Date();
        Date expiryDate = new Date(now.getTime() + EXPIRATION_TIME);

        return Jwts.builder()
                .setSubject(username)
                .setIssuedAt(now)
                .setExpiration(expiryDate)
                .signWith(SignatureAlgorithm.HS256, SECRET_KEY)
                .compact();
    }

    // Extract username (subject) from token
    public String extractUsername(String token) {
        return getClaims(token).getSubject();
    }

    // public void UsernamePasswordAuthenticationToken(String username,
    //         String password, List list) {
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

// package com.example.demo.security;
// import java.security.Key;
// import java.util.Date;
// import org.springframework.stereotype.Service;
// import com.example.demo.repository.*;
// import io.jsonwebtoken.JwtException;
// import io.jsonwebtoken.Jwts;
// import io.jsonwebtoken.SignatureAlgorithm;
// import io.jsonwebtoken.security.Keys;
// @Service
// public class JwtService {
//     private final Key key = Keys.secretKeyFor(SignatureAlgorithm.HS256);
//     private final long expirationMs = 86400000; // 24 hours
//     // private UserRepositoryJdbc userRepo;
//     // @Autowired
//     private UserRepositoryJdbc userRepositoryJdbc;
//     public String generateToken(String username) {
//         String jwtToken = Jwts.builder()
//                 .setSubject(username)
//                 .setIssuedAt(new Date())
//                 .setExpiration(new Date(System.currentTimeMillis() + expirationMs))
//                 .signWith(key)
//                 .compact();
//         userRepositoryJdbc.insertToken(username, "xxxx", new Date(), new Date(System.currentTimeMillis() + expirationMs));
//         return jwtToken;
//     }
//     public String extractUsername(String token) {
//         return Jwts.parserBuilder()
//                 .setSigningKey(key)
//                 .build()
//                 .parseClaimsJws(token)
//                 .getBody()
//                 .getSubject();
//     }
//     public boolean isTokenValid(String token) {
//         try {
//             extractUsername(token);
//             return true;
//         } catch (JwtException e) {
//             return false;
//         }
//     }
// }
