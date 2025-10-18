package com.example.demo.controllers;

import java.time.LocalDateTime;
import java.util.Collections;
import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RestController;

import com.example.demo.model.Post;
import com.example.demo.model.Users;
import com.example.demo.repository.UserRepository;
import com.example.demo.security.JwtService;
import com.example.demo.service.PostService;

@RestController
// @RequestMapping("/posts")
@CrossOrigin(origins = "http://localhost:4200",
        allowCredentials = "true",
        allowedHeaders = {"Authorization", "Content-Type"})
public class PostController {

    private final PostService postService;
    private final JwtService jwtService;
    private final UserRepository userRepository;
    // private final JwtAuthFilter jwtAuthFilter;

    public PostController(PostService postService, JwtService jwtService , UserRepository userRepository) {
        this.postService = postService;
        this.jwtService = jwtService;
        this.userRepository = userRepository;
        // this.jwtAuthFilter = jwtAuthFilter;

    }

    @PostMapping("/posts")
    public ResponseEntity<?> createPost(
            @RequestBody Post post,
            @RequestHeader("Authorization") String authHeader
    ) {
        System.out.println("posts creation TRIGGERED");
        System.out.println("auth => " + authHeader);
        System.out.println("post => " + post.getContent() + " " + post.getTitle());

        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            return ResponseEntity.status(401).body("Missing or invalid Authorization header");
        }
        String token = authHeader.substring(7);
        // String token = authHeader;
        if (!jwtService.isTokenValid(token)) {
            return ResponseEntity.status(401).body("Invalid token");
        }

        String creator = jwtService.extractUsername(token);
        post.setCreator(creator);
        List<Users> post_creator = userRepository.findByUsername(creator);
        // System.out.println("=====================user_CREATOR================\n" + post_creator.toString());

        for (Users user : post_creator) {
            // System.out.println("=====================user================\n" + user.getUsername());
            // System.out.println("=====================user================\n" + user.getUsername());
            post.setPost_Pfp(user.getFile());
        }
        post.setDate(LocalDateTime.now());
        post.setLikes(0);
        if (post.getTitle().isEmpty() || post.getContent().isEmpty())  {
            return ResponseEntity.ok().body(false);
        }
        Post saved = postService.save(post);
        return ResponseEntity.ok(saved);
    }

    @GetMapping("/posts")
    public ResponseEntity<?> getAllPosts() {
        List<Post> posts = postService.getAllPosts();
        if (posts.isEmpty()) {
            return ResponseEntity.ok(false);
        } else {
            Collections.reverse(posts);
            return ResponseEntity.ok(posts);
        }
    }
}
