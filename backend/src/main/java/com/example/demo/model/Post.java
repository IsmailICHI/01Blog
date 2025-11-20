package com.example.demo.model;

import java.time.LocalDateTime;
import java.util.List;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.OneToMany;
import jakarta.persistence.Table;
import jakarta.persistence.Transient;
import lombok.AllArgsConstructor;
import lombok.Data;

// import lombok.NoArgsConstructor;
// import jakarta.persistence.*;
// import lombok.*;
@Data
@AllArgsConstructor
// @NoArgsConstructor
@Entity
@Table(name = "posts")
public class Post {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)

    private Long id;

    @Column(length = 100)
    private String title;

    @Column(length = 1000) // Optional: for longer content
    private String content;

    @Column
    private String creator;

    @Column
    private LocalDateTime date;

    @Column(columnDefinition = "int default 0")
    private int likes;

    @Column
    private String post_pfp;

    @Column
    private String postFile;

    // Temporarily disabling comments if not needed yet
    @OneToMany(mappedBy = "postId", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private List<Comment> comments;
    @OneToMany(mappedBy = "post", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<Reports> reports;
    @Transient
    private boolean liked;
    @Transient
    private int commentCount;

    // public Post() {
    // } // Default constructor required by JPA
    public Post() {

    }

}
