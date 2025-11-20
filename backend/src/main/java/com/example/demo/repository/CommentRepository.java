package com.example.demo.repository;

import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import com.example.demo.model.Comment;

public interface CommentRepository extends JpaRepository<Comment, Long> {

    // Optional: Add custom queries later
    List<Comment> findByPostId(Long postId);

    Page<Comment> findByPostIdOrderByCreatedAtDesc(Long postId, Pageable pageable);

    int countByPostId(Long postId);

}

// // src/main/java/com/example/demo/repository/PostRepositoryJdbc.java
// package com.example.demo.repository;
// import java.util.List;
// import org.springframework.jdbc.core.JdbcTemplate;
// import org.springframework.jdbc.core.RowMapper;
// import org.springframework.stereotype.Repository;
// import com.example.demo.model.Users;
// @Repository
// public class PostRepositoryJdbc {
// private final JdbcTemplate jdbcTemplate;
// public PostRepositoryJdbc(JdbcTemplate jdbcTemplate) {
// this.jdbcTemplate = jdbcTemplate;
// }
// public int insertUser(String username, String email, String password) {
// String sql = "INSERT INTO posts (title, creator, content , created_at ,
// likes) VALUES (?, ? , ? , ?, ?)";
// return jdbcTemplate.update(sql, username, email, password);
// }
// public Users findByUser(String username, String password) {
// String sql = "SELECT * FROM users WHERE username = ?";
// List<Users> users = jdbcTemplate.query(sql, new Object[] { username },
// userRowMapper);
// System.out.println("xxx " + users);
// return users.isEmpty() ? null : users.get(0);
// }
// private final RowMapper<Users> userRowMapper = (rs, rowNum) -> new Users(
// rs.getLong("id"),
// rs.getString("username"),
// rs.getString("email"),
// rs.getString("password"));
// }
