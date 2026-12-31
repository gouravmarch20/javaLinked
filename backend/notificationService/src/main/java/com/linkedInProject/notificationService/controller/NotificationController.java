package com.linkedInProject.notificationService.controller;

import com.linkedInProject.notificationService.entity.Notification;
import com.linkedInProject.notificationService.service.NotificationService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/notifications")
@RequiredArgsConstructor
public class NotificationController {
    private final NotificationService notificationService;

    @GetMapping
    public List<Notification> inbox(@RequestHeader("X-User-Id") Long userId) {
        return notificationService.getInbox(userId);
    }
}
