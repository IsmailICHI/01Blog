package com.example.demo.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.demo.model.Friend;
import com.example.demo.model.Users;

public interface FriendRepository extends JpaRepository<Friend, Long> {

    List<Friend> findBySender(Users user);

    List<Friend> findByReceiverAndStatus(Users receiver, Friend.Status status);
    
    List<Friend> findBySenderAndStatus(Users receiver, Friend.Status status);
    
    boolean existsBySenderAndReceiver(Users sender, Users receiver);

    Optional<Friend> findBySenderAndReceiver(Users sender, Users receiver);
}
