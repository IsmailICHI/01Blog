package com.example.demo.service;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.List;
import java.util.Optional;

import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import com.example.demo.model.Comment;
import com.example.demo.model.Post;
import com.example.demo.model.Users;
import com.example.demo.repository.LikesRepository;
import com.example.demo.repository.PostRepository;
import com.example.demo.repository.UserRepository;

import jakarta.transaction.Transactional;

@Service
public class PostService {
    private static final String UPLOADS_DIR = System.getProperty("user.dir") + "/app-uploads/posts";
    private final PostRepository postRepository;
    private final UserRepository userRepo;
    private final LikesRepository likeRepo;
    private final CommentService commentService;

    public PostService(PostRepository postRepository,
            CommentService commentService,
            LikesRepository likeRepo,
            UserRepository userRepo) {
        this.postRepository = postRepository;
        this.commentService = commentService;
        this.userRepo = userRepo;
        this.likeRepo = likeRepo;
    }

    public Post save(Post post) {
        // System.out.println("post ==> " + post.getTitle() + " " + post.getContent());
        return postRepository.save(post);
    }

    public List<Post> getAllPosts() {
        // System.out.println("find all ==> " + postRepository.findAll());
        return postRepository.findAll();
    }

    @Transactional
    public Post addFile(Post post, MultipartFile postFile) throws IOException {
        if (postFile != null && !postFile.isEmpty()) {
            System.out.println("----------------Post FIle is -----------\n" + postFile);
            String contentType = postFile.getContentType();
            String originalFilename = postFile.getOriginalFilename();
            String fileName = System.currentTimeMillis() + "_" + originalFilename;

            // Define base upload directory
            Path baseUploadPath = Paths.get(UPLOADS_DIR);

            // Determine target subdirectory based on file type
            Path uploadPath;
            // String relativePath; // this will be stored in DB
            System.out.println("----------------Contenet type is -----------\n" + contentType);
            if (contentType != null && contentType.startsWith("image/")) {
                uploadPath = baseUploadPath.resolve("images");
                // relativePath = "/images/" + fileName;
            } else if (contentType != null && contentType.startsWith("video/")) {
                uploadPath = baseUploadPath.resolve("videos");
                // relativePath = "/videos/" + fileName;
            } else {
                throw new IOException("Unsupported file type: " + contentType);
            }

            // Ensure target directories exist
            if (!Files.exists(uploadPath)) {
                Files.createDirectories(uploadPath);
            }

            // Save file to the appropriate folder
            Path filePath = uploadPath.resolve(fileName);
            postFile.transferTo(filePath.toFile());

            // Save relative path in DB
            post.setPostFile(filePath.toString());

        } else {
            post.setPostFile("");
        }

        // return postRepository.save(post);
        return post;
    }

    public Optional<Post> getPostById(Long id) {
        return postRepository.findById(id);
    }

    public List<Comment> getCommentPostById(Long id) {
        return commentService.getCommentByPostId(id);
    }

    public List<Post> getPostsByCreator(String username) {
        return postRepository.findByCreator(username);
    }

    public void deletePostById(Long id) {
        postRepository.deleteById(id);
    }

    public List<Post> getFeedPosts(String username) {
        List<Post> feedPosts = postRepository.findPostsByFollowedUsers(username);
        Optional<Users> userId = userRepo.findByUsername(username);
        System.out.println(
                "user is in the post service : " + userId.get().getId() + " His Id is : " + userId.get().getUsername());
        feedPosts = feedPosts.stream().map(post -> {
            try {
                boolean liked = likeRepo.existsByPostIdAndLikedById(
                        post.getId(),
                        userId.get().getId());
                System.out.println("it is Liked by " + username + "? ==========> " + liked);
                post.setLiked(liked); // this adds the field dynamically

                return post;
            } catch (Exception e) {
                return null;
            }
        }).toList();
        return feedPosts;
    }

    public List<Post> getLikePosts(String username) {
        Optional<Users> userLiked = userRepo.findByUsername(username);
        return postRepository.findPostsLikedByUser(userLiked.get());
    }

    // public Post updatePost(Post post) {
    // return postRepository.
    // }
}
