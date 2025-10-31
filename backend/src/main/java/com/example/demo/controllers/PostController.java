package com.example.demo.controllers;

import java.time.LocalDateTime;
import java.util.Collections;
import java.util.List;
import java.util.Map;
import java.util.Optional;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
// import org.springframework.web.bind.annotation.ModelAttribute;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
// import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
// import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import com.example.demo.model.Comment;
import com.example.demo.model.Post;
import com.example.demo.model.Users;
import com.example.demo.repository.UserRepository;
import com.example.demo.security.JwtService;
import com.example.demo.service.PostService;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "http://localhost:4200", allowCredentials = "true", allowedHeaders = { "Authorization",
        "Content-Type" })
public class PostController {

    private final PostService postService;
    private final JwtService jwtService;
    private final UserRepository userRepository;
    // private final JwtAuthFilter jwtAuthFilter;

    public PostController(PostService postService, JwtService jwtService, UserRepository userRepository) {
        this.postService = postService;
        this.jwtService = jwtService;
        this.userRepository = userRepository;
        // this.jwtAuthFilter = jwtAuthFilter;

    }

    @PostMapping("/posts")
    public ResponseEntity<?> createPost(
            @RequestPart Post post,
            @RequestPart(value = "file", required = false) MultipartFile postFile,
            @RequestHeader("Authorization") String authHeader) {
        // System.out.println("posts creation TRIGGERED");
        // System.out.println("auth => " + authHeader);
        // System.out.println("post =====================> \n" + post.getPostFile());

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
        // System.out.println("=====================user_CREATOR================\n" +
        // post_creator.toString());

        for (Users user : post_creator) {
            if (user.getFile().isEmpty()) {
                post.setPost_pfp("");
            } else {
                post.setPost_pfp(user.getFile());
            }
        }
        // Post newPost = postService()
        post.setDate(LocalDateTime.now());
        post.setLikes(0);
        if (post.getTitle().isEmpty() || post.getContent().isEmpty()) {
            return ResponseEntity.ok().body(false);
        }
        try {
            Post newPost = post;
            if (postFile != null) {
                newPost = postService.addFile(post, postFile);
            }
            System.out.println("post with no file : \n" + newPost);
            postService.save(newPost);
            return ResponseEntity.ok(newPost);
        } catch (Exception e) {
            return ResponseEntity.status(500).body(Map.of("Error: ", e.getMessage()));
        }
        // Post saved = postService.save(post);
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

    @GetMapping("/post/{id}")
    public ResponseEntity<?> getPostById(@PathVariable Long id) {
        System.out.println("*********************** post by Id Triggedred *****************************");
        Optional<Post> post = postService.getPostById(id);
        List<Comment> comments = postService.getCommentPostById(id);
        if (comments != null) {
            post.get().setComments(comments);
        }
        if (post.isPresent()) {
            System.out.println("---------Post by id : " + post.get());
            return ResponseEntity.ok(post);
        } else {
            System.out.println("---------Not Found-------------- " + id);
            return ResponseEntity.status(404).body("Post not found");
        }
    }
}
