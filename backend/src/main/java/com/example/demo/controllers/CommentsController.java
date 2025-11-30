package com.example.demo.controllers;

import java.time.LocalDateTime;
import java.util.Collections;
import java.util.List;
import java.util.Map;
import java.util.Optional;

import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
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
@RequestMapping("/api/comments")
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

    @PostMapping()
    public ResponseEntity<?> createPost(
            @RequestBody Comment comment,
            @RequestHeader("Authorization") String authHeader) {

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

        comment.setComment_pfp(comment_creator.get().getFile());
        comment.setDate(LocalDateTime.now());
        comment.setLikes(0);
        if (comment.getContent().trim().isEmpty()) {
            System.out.println("Insert somthing !!!!!!!!!!!!!!!!!!!!!!!!!!");
            return ResponseEntity.ok().body(Map.of("Message", "Insert Something."));
        }
        Comment saved = commentService.save(comment);
        return ResponseEntity.ok(saved);
    }

    @GetMapping()
    public ResponseEntity<?> getCommentByPostId(
            @RequestParam Long postId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "5") int size,
            @RequestHeader("Authorization") String authHeader) {

        System.out.println("-------- COMMENTS ENDPOINT TRIGGERED --------\n");

        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            return ResponseEntity.status(401).body("Missing or invalid Authorization header");
        }

        String token = authHeader.substring(7);

        if (!jwtService.isTokenValid(token)) {
            return ResponseEntity.status(401).body("Invalid token");
        }

        Page<Comment> commentsPage = commentService.getCommentByPostId(postId, page, size);

        return ResponseEntity.ok(commentsPage);
    }

    @DeleteMapping("/{commentId}")
    public ResponseEntity<?> DeleteComment(@PathVariable Long commentId) {
        System.out.println("<------------------DELETE Comments Triggered -------------->");
        try {
            commentService.deleteComment(commentId);
        } catch (Exception e) {
            return ResponseEntity.status(404).body(Map.of("message", "Error deletting the comment."));
        }
        return ResponseEntity.ok().body(Map.of("message", "comment deleted successfully."));
    }

}
