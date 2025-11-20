package com.example.demo.controllers;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import com.example.demo.model.Post;
import com.example.demo.model.Users;
import com.example.demo.repository.UserRepository;
import com.example.demo.security.JwtService;
import com.example.demo.service.UserService;

import jakarta.servlet.http.HttpServletRequest;

@RestController
@RequestMapping("/api/admin")
@CrossOrigin(origins = "http://localhost:4200", allowCredentials = "true", allowedHeaders = { "Authorization",
        "Content-Type" }) // No need for allowCredentials now

public class AdminController {
    private final UserService userService;
    private final UserRepository userRepo;
    private final JwtService jwtService;

    public AdminController(UserService userService, JwtService jwtService, UserRepository userRepo) {
        this.userService = userService;
        this.jwtService = jwtService;
        this.userRepo = userRepo;
    }

    @PutMapping("/ban/{id}")
    public ResponseEntity<?> banUser(
            @PathVariable Long id,
            @RequestHeader("Authorization") String authHeader) {
        System.out.println("##################  BAN TRIGERRED #################\n");
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            System.out.println("-------------------authhead \n" + authHeader);
            return ResponseEntity.status(401).body("Missing or invalid Authorization header");
        }

        String token = authHeader.substring(7);
        if (!jwtService.isTokenValid(token)) {
            return ResponseEntity.status(401).body("Invalid token");
        }

        try {
            if (id == null) {
                return ResponseEntity.status(404).body("Post not found");
            }
            Optional<Users> userToBan = userRepo.findById(id);
            userToBan.get().setStatus("banned");
            userRepo.save(userToBan.get());
            System.out.println("return value VALID!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!");
            return ResponseEntity
                    .ok(Map.of("message", "user banned succefully!",
                            "status", userToBan.get().getStatus(),
                            "username", userToBan.get().getUsername()));
        } catch (Exception e) {
            return ResponseEntity.status(500).body(Map.of("Error", e.getMessage()));
        }
    }

    @PutMapping("/unban/{id}")
    public ResponseEntity<?> UnbanUser(
            @PathVariable Long id,
            @RequestHeader("Authorization") String authHeader) {
        System.out.println("##################  UnBAN TRIGERRED #################\n");
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            System.out.println("-------------------authhead \n" + authHeader);
            return ResponseEntity.status(401).body("Missing or invalid Authorization header");
        }

        String token = authHeader.substring(7);
        if (!jwtService.isTokenValid(token)) {
            return ResponseEntity.status(401).body("Invalid token");
        }

        try {
            if (id == null) {
                return ResponseEntity.status(404).body("Post not found");
            }
            Optional<Users> userToBan = userRepo.findById(id);
            userToBan.get().setStatus("active");
            userRepo.save(userToBan.get());
            System.out.println("return value VALID!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!");
            return ResponseEntity
                    .ok(Map.of("message", "user banned succefully!",
                            "status", userToBan.get().getStatus(),
                            "username", userToBan.get().getUsername()));
        } catch (Exception e) {
            return ResponseEntity.status(500).body(Map.of("Error", e.getMessage()));
        }
    }

    @GetMapping("/users")
    public ResponseEntity<?> getAllusersForAdmin(HttpServletRequest request) {
        String header = request.getHeader("Authorization");

        if (header == null || !header.startsWith("Bearer ")) {
            return ResponseEntity.status(401).body("Authorization header missing or invalid");
        }

        // Extract JWT token
        String token = header.substring(7); // remove "Bearer "

        String username = jwtService.extractUsername(token);
        System.out.println("============USERNAME IS============== " + username);
        List<Users> users = userRepo.findByUsernameNot(username);
        List<Map<String, ?>> filteredUsers = users.stream()
                .map(u -> Map.of(
                        "id", u.getId(),
                        "username", u.getUsername(),
                        "filepath", u.getFile(),
                        "role", u.getRole(),
                        "email", u.getEmail(),
                        "status", u.getStatus()))
                .collect(Collectors.toList());
        // return ResponseEntity.ok(users);
        System.out.println("USERS SIZE: " + users.size());
        users.forEach(u -> System.out.println("Found user: " + u.getUsername()));
        return ResponseEntity.ok(filteredUsers);
    }
}