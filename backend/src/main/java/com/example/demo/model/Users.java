package com.example.demo.model;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Data;
// import lombok.NoArgsConstructor;

@Entity
@Data
// @NoArgsConstructor
@AllArgsConstructor
@Table(name = "users")
public class Users {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String email;
    private String password;
    private String username;
    private String file;
    // private String file;
    // @Lob  // This annotation tells JPA to treat this field as a large object (BLOB).

    // Constructors
    public Users() {
    }

    // public Users(Long id, String username, String email, String password, String file) {
    //     this.id = id;
    //     this.email = email;
    //     this.username = username;
    //     this.password = password;
    //     this.file = file;
    // }

    // // Getters and setters
    // public Long getId() {
    //     return id;
    // }

    // public void setId(Long id) {
    //     this.id = id;
    // }

    // public String getEmail() {
    //     return email;
    // }

    // public void setEmail(String email) {
    //     this.email = email;
    // }

    // public String getUsername() {
    //     return username;
    // }

    // public void setUsername(String username) {
    //     this.username = username;
    // }

    // public String getPassword() {
    //     return password;
    // }

    // public void setPassword(String password) {
    //     this.password = password;
    // }

    // public String getFile() {
    //     // System.out.println("file data ===> " + file);
    //     return file;
    // }

    // public void setFile(String file) {
    //     // System.out.println("file data ===> " + file);
    //     this.file = file;
    // }
}
