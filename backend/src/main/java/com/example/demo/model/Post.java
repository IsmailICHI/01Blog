package com.example.demo.model;

import java.time.LocalDateTime;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
// import jakarta.persistence.*;
// import lombok.*;
@Data
@AllArgsConstructor
@NoArgsConstructor
@Entity
@Table(name = "posts")
public class Post {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)


    private Long id;
    @Column
    private String title;

    // @Column(length = 10000) // Optional: for longer content
    @Column
    private String content;

    @Column
    private String creator;

    @Column
    private LocalDateTime date;

    @Column
    private int likes;

    @Column
    private String post_pfp;

    // Temporarily disabling comments if not needed yet
    // @OneToMany(...)
    // private List<Comment> comments;
    // public Post() {
    // } // Default constructor required by JPA

    // public Post(String title, String content, String creator, LocalDateTime date, int likes) {
    //     this.title = title;
    //     this.content = content;
    //     this.creator = creator;
    //     this.date = date;
    //     this.likes = likes;
    // }

    // --- Getters and Setters ---
    // public Long getId() {
    //     return id;
    // }

    // public void setId(Long id) {
    //     this.id = id;
    // }

    // // ... (the rest of your getters and setters: title, content, creator, date, likes)
    // public String getTitle() {
    //     return title;
    // }

    // public void setTitle(String title) {
    //     this.title = title;
    // }

    // public String getContent() {
    //     return content;
    // }

    // public void setContent(String content) {
    //     this.content = content;
    // }

    // public String getCreator() {
    //     return creator;
    // }

    // public void setCreator(String creator) {
    //     this.creator = creator;
    // }

    // public LocalDateTime getDate() {
    //     return date;
    // }

    // public void setDate(LocalDateTime date) {
    //     this.date = date;
    // }

    // public int getLikes() {
    //     return likes;
    // }

    // public void setLikes(int likes) {
    //     this.likes = likes;
    // }
    // public void setPost_Pfp(String post_pfp) {
    //     this.post_pfp = post_pfp;
    // }

    // public String getPost_Pfp() {
    //     return post_pfp;
    // }
}

