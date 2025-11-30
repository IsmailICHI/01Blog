package com.example.demo.service;

import java.util.Optional;

import org.springframework.stereotype.Service;

import com.example.demo.model.Post;
import com.example.demo.model.Users;
import com.example.demo.model.likes;
import com.example.demo.repository.LikesRepository;
import com.example.demo.repository.PostRepository;
import com.example.demo.repository.UserRepository;

import lombok.AllArgsConstructor;

@Service
@AllArgsConstructor
public class LikesService {
    private final UserRepository userRepo;
    private final PostRepository postRepo;
    private final LikesRepository likesRepo;
    private final NotificationService notificationService;

    // Add like
    public String addLike(String username, Long postId) {
        Optional<Users> userOpt = userRepo.findByUsername(username);
        Optional<Post> postOpt = postRepo.findById(postId);

        if (userOpt.isEmpty() || postOpt.isEmpty()) {
            return "User or post not found.";
        }

        Users user = userOpt.get();
        Post post = postOpt.get();

        // Check if already liked
        Optional<likes> existingLike = likesRepo.findByPostAndLikedBy(post, user);
        if (existingLike.isPresent()) {
            return "Post already liked by this user.";
        }

        likes newLike = new likes();
        // if (!post.getCreator().equals(user.getUsername())) {
        newLike.setLikedBy(user);
        // }
        newLike.setPost(post);
        likesRepo.save(newLike);

        // Optionally increment post.likes count
        post.setLikes(post.getLikes() + 1);
        postRepo.save(post);

        // Optional: trigger notification to post owner
        System.out.println("Liked by =+++> " + post.getCreator() + "  the user is ==> " + user.getUsername() + "\n\n");
        if (!post.getCreator().equals(user.getUsername())) {
            notificationService.createNotification(post.getCreator(), user.getUsername() + " liked your post.");
        }

        return "Post liked successfully.";
    }

    // Remove like (unlike)
    public String removeLike(String username, Long postId) {
        Optional<Users> userOpt = userRepo.findByUsername(username);
        Optional<Post> postOpt = postRepo.findById(postId);

        if (userOpt.isEmpty() || postOpt.isEmpty()) {
            return "User or post not found.";
        }

        Users user = userOpt.get();
        Post post = postOpt.get();

        Optional<likes> existingLike = likesRepo.findByPostAndLikedBy(post, user);
        if (existingLike.isEmpty()) {
            return "Like not found for this user and post.";
        }

        likesRepo.delete(existingLike.get());

        // Optionally decrement likes count
        post.setLikes(Math.max(0, post.getLikes() - 1));
        postRepo.save(post);

        return "Post unliked successfully.";
    }

    public boolean isPostLikedByUser(Long postId, String username) {

        Users user = userRepo.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));

        return likesRepo.existsByPostIdAndLikedById(postId, user.getId());
    }
}
