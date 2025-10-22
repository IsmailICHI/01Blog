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
import com.example.demo.repository.PostRepository;

import jakarta.transaction.Transactional;

@Service
public class PostService {
    private static final String UPLOADS_DIR = System.getProperty("user.dir") + "/app-uploads/posts";
    private final PostRepository postRepository;
    private final CommentService commentService;

    public PostService(PostRepository postRepository, CommentService commentService) {
        this.postRepository = postRepository;
        this.commentService = commentService;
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
        // Handle profile picture upload
        if (postFile != null && !postFile.isEmpty()) {
            String fileName = System.currentTimeMillis() + "_" + postFile.getOriginalFilename();
            System.out.println("fiel name " + fileName);
            Path uploadPath = Paths.get(UPLOADS_DIR);

            if (!Files.exists(uploadPath)) {
                Files.createDirectories(uploadPath);
            } else {
                Path filePath = uploadPath.resolve(fileName);
                // System.out.println("file path " + filePath);
                postFile.transferTo(filePath.toFile());
                // System.out.println("File exists after save? " + Files.exists(filePath));
                // Save the path in the user entity
                post.setPostFile(filePath.toString());
            }
        } else {
            post.setPostFile("");
        }
        // System.out.println("user name " + user);
        return postRepository.save(post);
    }

    public Optional<Post> getPostById(Long id) {
        return postRepository.findById(id);
    }

    public List<Comment> getCommentPostById(Long id) {
        return commentService.getCommentByPostId(id);
    }
}
