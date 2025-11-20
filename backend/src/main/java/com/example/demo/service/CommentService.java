package com.example.demo.service;

import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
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
        // System.out.println("Comment ==> " + Comment.getTitle() + " " +
        // Comment.getContent());
        return commentRepository.save(comment);
    }

    public List<Comment> getAllComments() {
        // System.out.println("find all ==> " + commentRepository.findAll());
        return commentRepository.findAll();
    }

    public Page<Comment> getCommentByPostId(Long postId, int page, int size) {
        Pageable pageable = PageRequest.of(page, size);
        return commentRepository.findByPostIdOrderByCreatedAtDesc(postId, pageable);
    }

    public int getCommentsCount(Long postId) {
        return commentRepository.countByPostId(postId);
    }
}
