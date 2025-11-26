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
