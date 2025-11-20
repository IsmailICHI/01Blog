package com.example.demo.service;

import java.util.List;
import java.util.Optional;

import org.springframework.stereotype.Service;
import com.example.demo.model.Friend;
import com.example.demo.model.Users;
import com.example.demo.repository.FriendRepository;
import com.example.demo.repository.UserRepository;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class FriendService {

    private final FriendRepository friendRepo;
    private final UserRepository userRepo;
    private final NotificationService notificationService;

    // --- Send Friend Request ---
    public String sendRequest(String senderName, String receiverName) {
        if (senderName.equals(receiverName)) {
            return "You cannot send a request to yourself.";
        }
        notificationService.createNotification(receiverName, senderName + " followed you.");

        Optional<Users> sender = userRepo.findByUsername(senderName);
        Optional<Users> receiver = userRepo.findByUsername(receiverName);

        if (friendRepo.existsBySenderAndReceiver(sender.get(), receiver.get())) {
            return "Friend request or friendship already exists.";
        }

        Friend request = new Friend();
        request.setSender(sender.get());
        request.setReceiver(receiver.get());
        request.setStatus(Friend.Status.ACCEPTED);
        friendRepo.save(request);

        return String.format("Friend request sent by %s .", senderName);
    }

    // --- Respond to Request ---
    // public String respondToRequest(Long requestId, boolean accept) {
    //     Friend request = friendRepo.findById(requestId)
    //             .orElseThrow(() -> new RuntimeException("Request not found"));

    //     if (request.getStatus() == Friend.Status.ACCEPTED) {
    //         return "This request has already been processed.";
    //     }

    //     if (accept) {
    //         request.setStatus(Friend.Status.ACCEPTED);
    //         friendRepo.save(request);
    //         // No need to create a reverse record; logic checks both directions.
    //     }
    //     return "Friend request accepted.";
    //     // else {
    //     // request.setStatus(Friend.Status.DECLINED);
    //     // friendRepo.save(request);
    //     // return "Friend request declined.";
    //     // }
    // }

    // --- Get All Friends of a User ---
    public List<Users> getFriends(Long userId) {
        Users user = userRepo.findById(userId).orElseThrow();

        return friendRepo.findAll().stream()
                .filter(f -> f.getStatus() == Friend.Status.ACCEPTED &&
                        (f.getSender().equals(user) || f.getReceiver().equals(user)))
                .map(f -> f.getSender().equals(user) ? f.getReceiver() : f.getSender())
                .toList();
    }

    // --- Get Pending Requests (Received) ---
    public List<Friend> getFollowers(String userId) {
        System.out.println("------------Accept service triggered-----------");
        Optional<Users> user = userRepo.findByUsername(userId);
        System.out.println(
                "user FOUND =========+>" + user.get());
        return friendRepo.findByReceiverAndStatus(user.get(), Friend.Status.ACCEPTED);
    }

    public List<Friend> getFollowings(String userId) {
        System.out.println("------------Accept service triggered-----------");
        Optional<Users> user = userRepo.findByUsername(userId);
        System.out.println(
                "user FOUND =========+>" + user.get());
        return friendRepo.findBySenderAndStatus(user.get(), Friend.Status.ACCEPTED);
    }

}
