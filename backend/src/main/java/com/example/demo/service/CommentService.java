package com.example.demo.service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.example.demo.model.Comment;
import com.example.demo.repository.CommentRepository;

@Service
public class CommentService {

    private final CommentRepository commentRepository;

    public CommentService(CommentRepository commentRepository) {
        this.commentRepository = commentRepository;
    }

    public Comment save(Comment comment) {
        // System.out.println("Comment ==> " + Comment.getTitle() + " " + Comment.getContent());
        return commentRepository.save(comment);
    }

    public List<Comment> getAllComments() {
        // System.out.println("find all ==> " + commentRepository.findAll());
        return commentRepository.findAll();
    }

    public List<Comment> getCommentByPostId(Long postId) {
        return commentRepository.findByPostId(postId);
    }
}
