package com.example.demo.controllers;

import java.util.List;
import java.util.Map;
import java.util.Optional;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.example.demo.model.Post;
import com.example.demo.model.Reports;
import com.example.demo.model.Users;
import com.example.demo.repository.UserRepository;
import com.example.demo.security.JwtService;
import com.example.demo.service.PostService;
import com.example.demo.service.ReportService;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "http://localhost:4200", allowCredentials = "true", allowedHeaders = { "Authorization",
        "Content-Type" })
public class ReportController {

    private final PostService postService;
    private final JwtService jwtService;
    private final UserRepository userRepository;
    private final ReportService reportService;
    // private final JwtAuthFilter jwtAuthFilter;

    public ReportController(PostService postService,
            JwtService jwtService,
            UserRepository userRepository,
            ReportService reportService) {
        this.postService = postService;
        this.jwtService = jwtService;
        this.userRepository = userRepository;
        this.reportService = reportService;
        // this.jwtAuthFilter = jwtAuthFilter;

    }

    @PostMapping("/report/post/{id}")
    public ResponseEntity<?> reportPost(
            @PathVariable Long id,
            @RequestBody String reason,
            @RequestHeader("Authorization") String authHeader) {

        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            return ResponseEntity.status(401).body(Map.of("message", "Missing or invalid Authorization header"));
        }

        String token = authHeader.substring(7);
        if (!jwtService.isTokenValid(token)) {
            return ResponseEntity.status(401).body(Map.of("message", "Invalid token"));
        }

        String username = jwtService.extractUsername(token);

        Optional<Post> postOpt = postService.getPostById(id);
        if (postOpt.get().getCreator().equals(username)) {
            return ResponseEntity.ok().body(Map.of("message", "You can't report you own post."));
        }
        if (postOpt.isEmpty()) {
            return ResponseEntity.status(404).body(Map.of("message", "Post not found"));
        }
        reportService.reportPost(postOpt.get(), username, reason);
        return ResponseEntity.ok(Map.of("message", "Report submitted succefully"));
    }

    @PostMapping("/report/user/{username}")
    public ResponseEntity<?> reportUser(
            @PathVariable String username,
            @RequestBody String reason,
            @RequestHeader("Authorization") String authHeader) {
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            return ResponseEntity.status(401).body(Map.of("message", "Missing or invalid Authorization header"));
        }

        String token = authHeader.substring(7);
        if (!jwtService.isTokenValid(token)) {
            return ResponseEntity.status(401).body(Map.of("message", "Invalid token"));
        }

        try {
            String reporter = jwtService.extractUsername(token);
            Optional<Users> user = userRepository.findByUsername(username);
            reportService.reportUser(user.get(), reporter, reason);

        } catch (Exception e) {
            ResponseEntity.status(500).body(Map.of("message", "Error reposting this user."));
        }
        return ResponseEntity.ok(Map.of("message", "Report user submitted succefully"));
    }

    @GetMapping("/reports")
    public ResponseEntity<?> reportPost(
            @RequestHeader("Authorization") String authHeader) {

        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            return ResponseEntity.status(401).body(Map.of("message", "Missing or invalid Authorization header"));
        }

        String token = authHeader.substring(7);
        if (!jwtService.isTokenValid(token)) {
            return ResponseEntity.status(401).body(Map.of("message", "Invalid token"));
        }

        // String username = jwtService.extractUsername(token);

        // Optional<Post> postOpt = postService.getPostById(id);
        // if (postOpt.isEmpty()) {
        // return ResponseEntity.status(404).body(Map.of("message", "Post not found"));
        // }
        // reportService.reportPost(postOpt.get(), username, reason);
        try {
            List<Reports> reports = reportService.getAllReposrts();
            return ResponseEntity.ok(reports);
        } catch (Exception e) {
            return ResponseEntity.status(500).body(Map.of("message", "Error getting reposrts."));
        }
        // if (reports.isEmpty()) {
        // }
        // // System.out.println("index 2 :: \n" + reports.get());
        // return ResponseEntity.ok(reports);
    }
}
