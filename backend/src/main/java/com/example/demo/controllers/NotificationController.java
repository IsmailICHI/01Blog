package com.example.demo.controllers;

import com.example.demo.model.Notification;
import com.example.demo.service.NotificationService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/notifications")
@RequiredArgsConstructor
public class NotificationController {

    private final NotificationService notificationService;
    
    // @GetMapping("/{userId}")
    // public List<Notification> getUserNotifications(@PathVariable Long userId) {
    //     return notificationService.getNotifications(userId);
    // }

    // @PostMapping("/read/{notificationId}")
    // public void markAsRead(@PathVariable Long notificationId) {
    //     notificationService.markAsRead(notificationId);
    // }
}
