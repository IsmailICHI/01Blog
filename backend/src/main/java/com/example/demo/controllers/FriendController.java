package com.example.demo.controllers;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.example.demo.model.Friend;
import com.example.demo.security.JwtService;
// import com.example.demo.model.Users;
import com.example.demo.service.FriendService;

// import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/friends")
// @RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:4200", allowCredentials = "true", allowedHeaders = { "Authorization",
        "Content-Type" }) // No need for allowCredentials now
public class FriendController {

    private final FriendService friendService;
    private final JwtService jwtService;

    public FriendController(FriendService friendService, JwtService jwtService) {
        this.friendService = friendService;
        this.jwtService = jwtService;
    }

    // Send a friend request
    @PostMapping("/request")
    public ResponseEntity<String> sendRequest(@RequestParam String senderName,
            @RequestParam String receiverName,
            @RequestHeader("Authorization") String authHeader) {
        System.out.println("------------SENDING REQUEST CONTROLLER triggered-----------");

        System.out.println("Authorization ===+++> \n" + authHeader.toString());
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {

            // System.out.println("------------Accept service triggered-----------");

            System.out.println("-------------------authhead \n" + authHeader);
            return ResponseEntity.status(401).body("Missing or invalid Authorization header");
        }

        String token = authHeader.substring(7);
        if (!jwtService.isTokenValid(token)) {
            return ResponseEntity.status(401).body("Invalid token");
        }
        String response = friendService.sendRequest(senderName, receiverName);
        System.out.println("FREIND REQUEST HAS BEEN SENT SUCCEFULY!!!!!!!!!\n");
        return ResponseEntity.ok(response);
    }

    // Accept or decline a request
    // @PostMapping("/respond")
    // public ResponseEntity<String> respondToRequest(
    // @RequestParam Long requestId,
    // @RequestParam boolean accept) {
    // String response = friendService.respondToRequest(requestId, accept);
    // return ResponseEntity.ok(response);
    // }

    // Get all friends
    // @GetMapping("/{userId}")
    // public ResponseEntity<List<Users>> getFriends(@PathVariable Long userId) {
    // List<Users> friends = friendService.getFriends(userId);
    // return ResponseEntity.ok(friends);
    // }

    // // Get pending friend requests
    @GetMapping("/followers/{userId}")
    public ResponseEntity<List<Friend>> getFollowers(@PathVariable String userId) {
        List<Friend> requests = friendService.getFollowers(userId);
        System.out.println("===<resueqts are : " + requests);
        System.out.println("===<for a user is : " + userId);
        return ResponseEntity.ok(requests);
    }

    @GetMapping("/followings/{userId}")
    public ResponseEntity<List<Friend>> getFollowings(@PathVariable String userId) {
        List<Friend> requests = friendService.getFollowings(userId);
        System.out.println("===<resueqts are : " + requests);
        System.out.println("===<for a user is : " + userId);
        return ResponseEntity.ok(requests);
    }
}
