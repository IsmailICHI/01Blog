package com.example.demo.service;

import com.example.demo.model.Notification;
import com.example.demo.model.Users;
import com.example.demo.repository.NotificationRepository;
import com.example.demo.repository.UserRepository;
// import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
// @RequiredArgsConstructor
public class NotificationService {

    private final NotificationRepository notificationRepo;
    private final UserRepository userRepo;

    public NotificationService(NotificationRepository notificationRepo,
            UserRepository userRepo) {
        this.notificationRepo = notificationRepo;
        this.userRepo = userRepo;
    }

    public void createNotification(String recipient, String message) {
        System.out.println("-----------Create Notif Triggered-------------");
        Optional<Users> recipientData = userRepo.findByUsername(recipient);
        // .orElseThrow(() -> new RuntimeException("User not found"));
        if (recipientData == null || recipientData.isEmpty()) {
            return;
        }
        System.out.println("recipient is : " + recipient);
        // Notification notif = Notification.builder()
        // .recipient(recipient)
        // .message(message)
        // .build();
        Notification notif = new Notification();
        notif.setMessage(message);
        notif.setRecipient(recipientData.get());
        System.out.println(notif);
        notificationRepo.save(notif);
    }

    public List<Notification> getNotifications(Long userId) {
        Users user = userRepo.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        return notificationRepo.findByRecipientOrderByCreatedAtDesc(user);
    }

    public void markAsRead(Long notificationId) {
        Notification notif = notificationRepo.findById(notificationId)
                .orElseThrow(() -> new RuntimeException("Notification not found"));
        notificationRepo.delete(notif);
        // notif.setRead(true);
    }
}
