package com.example.demo.controllers;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Map;
import java.util.Optional;

import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
// import org.springframework.security.web.header.Header;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
// import org.springframework.web.bind.annotation.ModelAttribute;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
// import org.springframework.web.bind.annotation.RequestBody;
// import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
// import org.springframework.web.bind.annotation.RequestParam;
// import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import com.example.demo.model.Comment;
import com.example.demo.model.Friend;
import com.example.demo.model.Post;
// import com.example.demo.model.Reports;
import com.example.demo.model.Users;
import com.example.demo.repository.UserRepository;
import com.example.demo.security.JwtService;
import com.example.demo.service.FriendService;
import com.example.demo.service.NotificationService;
import com.example.demo.service.PostService;
// import com.example.demo.service.ReportService;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "http://localhost:4200", allowCredentials = "true", allowedHeaders = { "Authorization",
        "Content-Type" })
public class PostController {

    private final PostService postService;
    private final JwtService jwtService;
    private final UserRepository userRepository;
    private final NotificationService notificationService;
    // private final JwtAuthFilter jwtAuthFilter;
    private final FriendService friendService;

    public PostController(PostService postService,
            JwtService jwtService,
            UserRepository userRepository,
            FriendService friendService,
            NotificationService notificationService) {
        this.postService = postService;
        this.jwtService = jwtService;
        this.userRepository = userRepository;
        this.friendService = friendService;
        this.notificationService = notificationService;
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
        Optional<Users> post_creator = userRepository.findByUsername(creator);
        // System.out.println("=====================user_CREATOR================\n" +
        // post_creator.toString());

        // for (Users user : post_creator) {
        if (post_creator.get().getFile().isEmpty()) {
            post.setPost_pfp("");
        } else {
            post.setPost_pfp(post_creator.get().getFile());
        }
        // }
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
            // ✅ Notify all followers
            List<Friend> followers = friendService.getFollowers(creator);
            if (followers != null && !followers.isEmpty()) {
                for (Friend follower : followers) {
                    System.out.println(
                            "-----------------------------------------------Followers are ==> " + follower.getSender());
                    Users followerName = follower.getSender();
                    if (followerName != null && !followerName.getUsername().equals(creator)) {
                        System.out.println("-------creator IS ::::::> " + creator + "\nANd the follower is ::::> "
                                + followerName.getUsername());
                        notificationService.createNotification(
                                followerName.getUsername(),
                                creator + " has just created a new post!");
                    }
                }
            }
            System.out.println("post with no file : \n" + newPost);
            postService.save(newPost);
            return ResponseEntity.ok(newPost);
        } catch (Exception e) {
            return ResponseEntity.status(500).body(Map.of("Error: ", e.getMessage()));
        }
        // Post saved = postService.save(post);
    }

    @GetMapping("/posts/profile/{user}")
    public ResponseEntity<?> getAllPosts(@RequestHeader("Authorization") String authHeader,
            @PathVariable(required = false) String user,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "5") int size) {
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            return ResponseEntity.status(401).body("Missing or invalid Authorization header");
        }

        String token = authHeader.substring(7);
        if (!jwtService.isTokenValid(token)) {
            return ResponseEntity.status(401).body("Invalid token");
        }

        String username;
        if (!user.isEmpty()) {
            username = user;
        } else {
            username = jwtService.extractUsername(token);
        }
        // Get posts created by the logged-in user
        Page<Post> myPosts = postService.getPostsByCreator(username, page, size);

        if (myPosts.isEmpty()) {
            return ResponseEntity.status(202).body(new ArrayList<>());
        } else {
            // Collections.reverse(myPosts); // optional: latest first
            return ResponseEntity.ok(myPosts);
        }
    }

    @GetMapping("/posts/feed")
    public ResponseEntity<?> getFeedPosts(@RequestHeader("Authorization") String authHeader,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "5") int size) {
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            return ResponseEntity.status(401).body("Missing or invalid Authorization header");
        }

        String token = authHeader.substring(7);
        if (!jwtService.isTokenValid(token)) {
            return ResponseEntity.status(401).body("Invalid token");
        }

        String username = jwtService.extractUsername(token);

        // Get posts created by the logged-in user
        Page<Post> feedPosts = postService.getFeedPosts(username, page, size);

        if (feedPosts == null || feedPosts.isEmpty()) {
            System.out.println("-----------Error getting posts for the FEED !!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!");
            return ResponseEntity.status(202).body(new ArrayList<>());
        } else {
            // Collections.reverse(feedPosts); // optional: latest first
            return ResponseEntity.ok(feedPosts);
        }
    }

    @GetMapping("/posts/all")
    public ResponseEntity<?> getAllPosts() {
        List<Post> posts = postService.getAllPosts();
        if (posts.isEmpty()) {
            return ResponseEntity.status(202).body(Map.of("message", "No posts available for now."));
        } else {
            Collections.reverse(posts);
            return ResponseEntity.ok(posts);
        }
    }

    @GetMapping("/posts/Liked")
    public ResponseEntity<?> getLikedPosts(@RequestHeader("Authorization") String authHeader,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "5") int size) {
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            System.out.println("-------------------authhead \n" + authHeader);
            return ResponseEntity.status(401).body("Missing or invalid Authorization header");
        }

        String token = authHeader.substring(7);
        if (!jwtService.isTokenValid(token)) {
            return ResponseEntity.status(401).body("Invalid token");
        }
        String username = jwtService.extractUsername(token);
        try {
            Page<Post> postsLiked = postService.getLikePosts(username, page, size);
            if (postsLiked.isEmpty()) {
                return ResponseEntity.status(202).body(new ArrayList<>());
            }
            return ResponseEntity.ok().body(postsLiked);
        } catch (Exception e) {
            System.out.println("Error getting liked posts.  \n\n ==> " + e);
            return ResponseEntity.status(500).body(Map.of("Error", "Error getting liked posts."));
        }
    }

    @GetMapping("/post/{id}")
    public ResponseEntity<?> getPostById(@PathVariable Long id,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "5") int size) {
        System.out.println("*********************** post by Id Triggedred *****************************");
        Optional<Post> post = postService.getPostById(id);
        List<Comment> comments = postService.getCommentPostById(id, page, size).getContent();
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

    // delete
    @DeleteMapping("/post/delete/{id}")
    public ResponseEntity<?> deletePostById(
            @PathVariable Long id,
            @RequestHeader("Authorization") String authHeader) {

        System.out.println("*********************** delete post triggered *****************************");

        // 🔒 Validate token
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            return ResponseEntity.status(401).body("Missing or invalid Authorization header");
        }

        String token = authHeader.substring(7);
        if (!jwtService.isTokenValid(token)) {
            return ResponseEntity.status(401).body("Invalid token");
        }

        String username = jwtService.extractUsername(token);

        // 🔍 Find the post
        Optional<Post> existingPostOpt = postService.getPostById(id);
        if (existingPostOpt.isEmpty()) {
            System.out.println("---------Not Found-------------- " + id);
            return ResponseEntity.status(404).body("Post not found");
        }

        Post existingPost = existingPostOpt.get();

        // 🛑 Only allow creator or admin to delete
        if (!existingPost.getCreator().equals(username) && !jwtService.hasRole(token, "ADMIN")) {
            return ResponseEntity.status(403).body("You are not allowed to delete this post");
        }

        try {
            postService.deletePostById(id);
            System.out.println("---------Post deleted-------------- " + id);
            return ResponseEntity.ok(Map.of("message", "Post deleted successfully"));
        } catch (Exception e) {
            System.out.println("---------Delete error-------------- " + e.getMessage());
            return ResponseEntity.status(500).body(Map.of("error", e.getMessage()));
        }
    }

    @PutMapping("/edit/{id}")
    public ResponseEntity<?> updatePost(
            @PathVariable Long id,
            @RequestPart Post updatedPost,
            @RequestPart(value = "file", required = false) MultipartFile newFile,
            @RequestHeader("Authorization") String authHeader) {
        System.out.println(updatedPost);
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            return ResponseEntity.status(401).body("Missing or invalid Authorization header");
        }

        String token = authHeader.substring(7);
        if (!jwtService.isTokenValid(token)) {
            return ResponseEntity.status(401).body("Invalid token");
        }

        String username = jwtService.extractUsername(token);
        Optional<Post> existingPostOpt = postService.getPostById(id);
        System.out.println("------------------------post existing :\n" + existingPostOpt);
        if (existingPostOpt.isEmpty()) {
            return ResponseEntity.status(404).body("Post not found");
        }

        Post existingPost = existingPostOpt.get();

        if (!existingPost.getCreator().equals(username)) {
            return ResponseEntity.status(403).body(Map.of("message", "You are not allowed to update this post."));
        }

        try {
            if (updatedPost != null) {
                // Update fields on the existing, managed entity
                existingPost.setTitle(updatedPost.getTitle());
                existingPost.setContent(updatedPost.getContent());
                existingPost.setDate(LocalDateTime.now());

                // Handle new file upload if provided
                if (newFile != null && !newFile.isEmpty()) {
                    existingPost = postService.addFile(existingPost, newFile);
                }

                // Persist updates
                Post savedPost = postService.save(existingPost);

                return ResponseEntity.ok(savedPost);
            } else {
                System.out.println("\n==========the updated post is not present ===========\n");
                return ResponseEntity.status(404).body(Map.of("Error", "the updated post is not present"));
            }
        } catch (Exception e) {
            return ResponseEntity.status(500).body(Map.of("Error", e.getMessage()));
        }
    }

}
