package com.example.demo.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

// import com.example.demo.model.Friend;
import com.example.demo.model.Post;
import com.example.demo.model.Users;
import com.example.demo.model.likes;

public interface LikesRepository extends JpaRepository<likes, Long> {
    Optional<likes> findByPostAndLikedBy(Post post, Users likedBy);

    int countByPost(Post post);

    boolean existsByPostIdAndLikedById(Long postId, Long userId);
}
