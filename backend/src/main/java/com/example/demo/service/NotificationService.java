package com.example.demo.service;

import com.example.demo.model.Notification;
import com.example.demo.model.Users;
import com.example.demo.repository.NotificationRepository;
import com.example.demo.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class NotificationService {

    private final NotificationRepository notificationRepo;
    private final UserRepository userRepo;

    public void createNotification(Long recipientId, String message) {
        Users recipient = userRepo.findById(recipientId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Notification notif = Notification.builder()
                .recipient(recipient)
                .message(message)
                .build();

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
        notif.setRead(true);
        notificationRepo.save(notif);
    }
}
