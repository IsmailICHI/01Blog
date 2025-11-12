package com.example.demo.controllers;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.example.demo.security.JwtService;
import com.example.demo.service.LikesService;

import lombok.AllArgsConstructor;

@RestController
@RequestMapping("/api/likes")
@AllArgsConstructor
@CrossOrigin(origins = "http://localhost:4200")
public class LikesController {

    private final LikesService likesService;
    private final JwtService jwtService;

    @PostMapping("/add/{postId}")
    public ResponseEntity<String> likePost(@PathVariable Long postId,
            @RequestHeader("Authorization") String authHeader) {
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            return ResponseEntity.status(401).body("Missing or invalid Authorization header");
        }

        String token = authHeader.substring(7);
        if (!jwtService.isTokenValid(token)) {
            return ResponseEntity.status(401).body("Invalid token");
        }

        String username = jwtService.extractUsername(token);

        String response = likesService.addLike(username, postId);
        return ResponseEntity.ok(response);
    }

    @DeleteMapping("/unlike/{postId}")
    public ResponseEntity<String> unlikePost(@PathVariable Long postId,
            @RequestHeader("Authorization") String authHeader) {
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            return ResponseEntity.status(401).body("Missing or invalid Authorization header");
        }

        String token = authHeader.substring(7);
        if (!jwtService.isTokenValid(token)) {
            return ResponseEntity.status(401).body("Invalid token");
        }

        String username = jwtService.extractUsername(token);
        String response = likesService.removeLike(username, postId);
        return ResponseEntity.ok(response);
    }
}
