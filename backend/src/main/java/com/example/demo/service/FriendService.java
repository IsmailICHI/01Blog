package com.example.demo.service;

import java.util.List;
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
        List<Users> receiverId = userRepo.findByUsername(receiverName);
        Long Rid = new Long(0);
        for (Users user : receiverId) {
            Rid = user.getId();
        }
        notificationService.createNotification(Rid, senderName + " sent you a friend request.");

        List<Users> senders = userRepo.findByUsername(senderName);
        // .orElseThrow(() -> new RuntimeException("Sender not found"));
        List<Users> receivers = userRepo.findByUsername(receiverName);
        // .orElseThrow(() -> new RuntimeException("Receiver not found"));
        Users sender = new Users();
        Users receiver = new Users();
        // Check if a request or friendship already exists (in either direction)
        for (Users user : senders) {
            sender = user;
        }
        for (Users user : receivers) {
            receiver = user;
        }

        if (friendRepo.existsByUserAndFriend(sender, receiver) ||
                friendRepo.existsByUserAndFriend(receiver, sender)) {
            return "Friend request or friendship already exists.";
        }

        Friend request = new Friend();
        request.setUser(sender);
        request.setFriend(receiver);
        request.setStatus(Friend.Status.PENDING);
        friendRepo.save(request);

        return "Friend request sent.";
    }

    // --- Respond to Request ---
    public String respondToRequest(Long requestId, boolean accept) {
        Friend request = friendRepo.findById(requestId)
                .orElseThrow(() -> new RuntimeException("Request not found"));

        if (request.getStatus() != Friend.Status.PENDING) {
            return "This request has already been processed.";
        }

        if (accept) {
            request.setStatus(Friend.Status.ACCEPTED);
            friendRepo.save(request);
            // No need to create a reverse record; logic checks both directions.
            return "Friend request accepted.";
        } else {
            request.setStatus(Friend.Status.DECLINED);
            friendRepo.save(request);
            return "Friend request declined.";
        }
    }

    // --- Get All Friends of a User ---
    public List<Users> getFriends(Long userId) {
        Users user = userRepo.findById(userId).orElseThrow();

        return friendRepo.findAll().stream()
                .filter(f -> f.getStatus() == Friend.Status.ACCEPTED &&
                        (f.getUser().equals(user) || f.getFriend().equals(user)))
                .map(f -> f.getUser().equals(user) ? f.getFriend() : f.getUser())
                .toList();
    }

    // --- Get Pending Requests (Received) ---
    public List<Friend> getPendingRequests(Long userId) {
        Users user = userRepo.findById(userId).orElseThrow();
        return friendRepo.findByFriendAndStatus(user, Friend.Status.PENDING);
    }
}
