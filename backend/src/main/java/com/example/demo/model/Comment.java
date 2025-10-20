package com.example.demo.model;

import java.time.LocalDateTime;

import jakarta.persistence.Column;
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

    @Column(length = 1000) // Optional: for longer content
    private String content;

    @Column
    private String creator;

    @Column
    private LocalDateTime date;

    @Column
    private int likes;

    @Column
    private Long postId;

    private String comment_pfp;
    // Temporarily disabling comments if not needed yet
    // @OneToMany(...)
    // private List<Comment> comments;
    // public Comment() {
    // } // Default constructor required by JPA

}
