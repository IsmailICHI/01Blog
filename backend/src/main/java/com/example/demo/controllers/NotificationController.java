package com.example.demo.controllers;

import com.example.demo.model.Notification;
import com.example.demo.model.Users;
import com.example.demo.repository.UserRepository;
import com.example.demo.service.NotificationService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/notifs")
@RequiredArgsConstructor
public class NotificationController {

    private final NotificationService notificationService;
    private final UserRepository userRepo;

    @GetMapping("/{username}")
    public List<Notification> getUserNotifications(@PathVariable String username) {
        Optional<Users> userId = userRepo.findByUsername(username);
        return notificationService.getNotifications(userId.get().getId());
    }

    @DeleteMapping("/read/{notifId}")
    public void markAsRead(@PathVariable Long notifId) {
        notificationService.markAsRead(notifId);
    }
}
