package com.example.demo.controllers;

import java.time.LocalDateTime;
import java.util.Collections;
import java.util.List;
import java.util.Optional;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.example.demo.model.Comment;
import com.example.demo.model.Users;
import com.example.demo.repository.UserRepository;
import com.example.demo.security.JwtService;
import com.example.demo.service.CommentService;
// import com.example.demo.service.PostService;

@RestController
@RequestMapping("/api")
// @RequestMapping("/posts")
@CrossOrigin(origins = "http://localhost:4200", allowCredentials = "true", allowedHeaders = { "Authorization",
        "Content-Type" })
public class CommentsController {

    private final CommentService commentService;
    private final JwtService jwtService;
    private final UserRepository userRepository;
    // private final JwtAuthFilter jwtAuthFilter;

    public CommentsController(CommentService commentService, JwtService jwtService, UserRepository userRepository) {
        this.commentService = commentService;
        this.jwtService = jwtService;
        this.userRepository = userRepository;
        // this.jwtAuthFilter = jwtAuthFilter;

    }

    @PostMapping("/comments")
    public ResponseEntity<?> createPost(
            @RequestBody Comment comment,
            @RequestHeader("Authorization") String authHeader) {
        // System.out.println("comments creation TRIGGERED");
        // System.out.println("auth => " + authHeader);
        // System.out.println("comment => " + comment.getContent());

        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            return ResponseEntity.status(401).body("Missing or invalid Authorization header");
        }
        String token = authHeader.substring(7);
        // String token = authHeader;
        if (!jwtService.isTokenValid(token)) {
            return ResponseEntity.status(401).body("Invalid token");
        }

        String creator = jwtService.extractUsername(token);
        comment.getPostId();
        comment.setCreator(creator);
        Optional<Users> comment_creator = userRepository.findByUsername(creator);
        // System.out.println("=====================user_CREATOR================\n" +
        // comment_creator.toString());

        // for (Users user : comment_creator) {
            // System.out.println("=====================user================\n" +
            // user.getUsername());
            // System.out.println("=====================user================\n" +
            // user.getUsername());
            comment.setComment_pfp(comment_creator.get().getFile());
        // }
        comment.setDate(LocalDateTime.now());
        comment.setLikes(0);
        if (comment.getContent().isEmpty()) {
            return ResponseEntity.ok().body(false);
        }
        Comment saved = commentService.save(comment);
        return ResponseEntity.ok(saved);
    }

    @GetMapping("/comments")
    public ResponseEntity<?> getCommentByPostId(@RequestParam Long postId) {
        List<Comment> comments = commentService.getCommentByPostId(postId);
        if (comments.isEmpty()) {
            return ResponseEntity.ok(Collections.emptyList());
        } else {
            Collections.reverse(comments); // optional
            return ResponseEntity.ok(comments);
        }
    }
}
