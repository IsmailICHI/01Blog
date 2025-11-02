package com.example.demo.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.demo.model.Friend;
import com.example.demo.model.Users;

public interface FriendRepository extends JpaRepository<Friend, Long> {

    List<Friend> findByUser(Users user);

    List<Friend> findByFriendAndStatus(Users friend, Friend.Status status);

    boolean existsByUserAndFriend(Users user, Users friend);

    Optional<Friend> findByUserAndFriend(Users user, Users friend);
}
