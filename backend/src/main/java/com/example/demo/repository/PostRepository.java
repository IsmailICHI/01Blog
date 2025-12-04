package com.example.demo.repository;

import com.example.demo.model.Post;
import com.example.demo.model.Users;

import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface PostRepository extends JpaRepository<Post, Long> {
    List<Post> findByCreator(String creator);

    @Query("""
                SELECT p
                FROM Post p
                WHERE p.creator IN (
                    SELECT f.receiver.username
                    FROM Friend f
                    WHERE f.status = com.example.demo.model.Friend.Status.ACCEPTED
                    AND f.sender.username = :username
                )
            """)
    List<Post> findPostsByFollowedUsers(@Param("username") String username);

    @Query("SELECT l.post FROM likes l WHERE l.likedBy = :user")
    // @Query("SELECT l.post FROM likes l WHERE l.likedBy = :user ORDER BY l.createdAt DESC")

    Page<Post> findPostsLikedByUser(@Param("user") Users user, Pageable pageable);

    Page<Post> findByCreatorInOrderByDateDesc(List<String> usernames, Pageable pageable);

}