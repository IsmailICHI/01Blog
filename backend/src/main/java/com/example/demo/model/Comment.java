package com.example.demo.model;

import java.time.LocalDateTime;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.*;

@Entity
@Data
@AllArgsConstructor
@NoArgsConstructor
@Table(name = "comments")
public class Comment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // @Column(length = 10000) // Optional: for longer content
    private String content;

    private String creator;

    private LocalDateTime date;

    private int likes;
    private Long postId;

    // Temporarily disabling comments if not needed yet
    // @OneToMany(...)
    // private List<Comment> comments;
    // public Comment() {
    // } // Default constructor required by JPA

    public Comment(String title, String content, String creator, LocalDateTime date, int likes, Long postId) {
        this.content = content;
        this.creator = creator;
        this.date = date;
        this.likes = likes;
        this.postId = postId;
    }

    // --- Getters and Setters ---
    // public Long getId() {
    // return id;
    // }

    // public void setId(Long id) {
    // this.id = id;
    // }

    // public String getContent() {
    // return content;
    // }

    // public void setContent(String content) {
    // this.content = content;
    // }

    // public String getCreator() {
    // return creator;
    // }

    // public void setCreator(String creator) {
    // this.creator = creator;
    // }

    // public LocalDateTime getDate() {
    // return date;
    // }

    // public void setDate(LocalDateTime date) {
    // this.date = date;
    // }

    // public int getLikes() {
    // return likes;
    // }

    // public void setLikes(int likes) {
    // this.likes = likes;
    // }

    // public Long getPost_Id() {
    // return postId;
    // }

    // public void setPostId(Long postId) {
    // this.postId = postId;
    // }
}
