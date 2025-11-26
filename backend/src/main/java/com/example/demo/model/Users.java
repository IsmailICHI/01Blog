package com.example.demo.model;

import java.time.Instant;

import org.hibernate.annotations.CreationTimestamp;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;
import jakarta.validation.constraints.Email;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
// import javax.xml.validation.*;
// import lombok.NoArgsConstructor;

@Entity
@Data
@Builder
// @NoArgsConstructor
@AllArgsConstructor
@Table(name = "users")
public class Users {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Email
    private String email;
    @Column(length = 8)
    private String password;
    @Column(name = "username", nullable = false, unique = true)
    private String username;
    private String file;
    @Column(name = "role", nullable = false)
    private String role;

    @Column(name = "status", nullable = false)
    private String status;
    @Column(nullable = false)
    @CreationTimestamp
    private Instant creatd_at;

    // Constructors
    public Users() {
    }
}
