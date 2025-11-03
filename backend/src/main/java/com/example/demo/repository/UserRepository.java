package com.example.demo.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.example.demo.model.Users;

public interface UserRepository extends JpaRepository<Users, Long> {

    Optional<Users> findByUsernameAndPassword(String username, String password);

    @Query("""
            SELECT u FROM Users u
            WHERE u.username <> :username
            AND u.id NOT IN (
            SELECT f.receiver.id FROM Friend f
            WHERE f.status = 'ACCEPTED' AND f.sender.id = :currUserId
            )
            """)

    List<Users> findNonFriends(@Param("username") String username,
            @Param("currUserId") Long currUserId);
    // List<Users> findAll();

    List<Users> findByUsernameNot(String username); // if filtering by username

    Optional<Users> findByUsername(String username);

    List<Users> findRoleByUsername(String username);
}

// =============using row sql Queries=================
// // src/main/java/com/example/demo/repository/UserRepositoryJdbc.java
// package com.example.demo.repository;
// import java.util.Date;
// import java.util.List;
// import org.springframework.jdbc.core.JdbcTemplate;
// import org.springframework.jdbc.core.RowMapper;
// import org.springframework.stereotype.Repository;
// import com.example.demo.model.User;
// @Repository
// public class UserRepositoryJdbc {
// private final JdbcTemplate jdbcTemplate;
// public UserRepositoryJdbc(JdbcTemplate jdbcTemplate) {
// this.jdbcTemplate = jdbcTemplate;
// }
// public Integer getId(String username) {
// String query = "SELECT id FROM users WHERE username = ?";
// return jdbcTemplate.queryForObject(query, new Object[]{username},
// Integer.class);
// }
// ;
// public int insertUser(String username, String email, String password) {
// String sql = "INSERT INTO users (username,email, password) VALUES (?, ? ,
// ?)";
// return jdbcTemplate.update(sql, username, email, password);
// }
// public int insertToken(String username, String token, Date created_at, Date
// expirationDate) {
// int user_id = getId(username);
// String sql = "INSERT INTO sessions (user_id, token , created_at, expires_at)
// VALUES (?, ? , ?, ?)";
// return jdbcTemplate.update(sql, user_id, created_at, expirationDate);
// }
// // public int insertToken(String token, String ) {
// // String sql = "INSERT INTO users (username,email, password) VALUES (?, ? ,
// // ?)";
// // return jdbcTemplate.update(sql, username, email, password);
// // }
// public User findByUser(String username, String password) {
// String sql = "SELECT * FROM users WHERE username = ? AND password = ?";
// List<User> users = jdbcTemplate.query(sql, new Object[]{username, password},
// userRowMapper);
// System.out.println("xxx " + users);
// return users.isEmpty() ? null : users.get(0);
// }
// private final RowMapper<User> userRowMapper = (rs, rowNum) -> new User(
// rs.getLong("id"),
// rs.getString("username"),
// rs.getString("email"),
// rs.getString("password"));
// }
