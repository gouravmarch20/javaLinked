package com.linkedInProject.notificationService.service;

import com.linkedInProject.notificationService.entity.Notification;
import com.linkedInProject.notificationService.repository.NotificationRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;


@Service
@Slf4j
@RequiredArgsConstructor
public class NotificationService {

    private final NotificationRepository notificationRepository;

    public java.util.List<Notification> getInbox(Long userId) {
        return notificationRepository.findByUserIdOrderByCreatedAtDescIdDesc(userId);
    }

    public void addPostCreatedNotification(Long userId, String message, String eventId) {
        if (notificationRepository.insertIfNewEvent(userId, message, eventId) == 0) {
            log.debug("Notification already exists for event {}", eventId);
        }
    }

    public void addNotification(Notification notification) {
        log.info("Adding notification to db, message: {}", notification.getMessage());
        notification = notificationRepository.save(notification);

//        SendMailer to send email
//        FCM
    }


}
