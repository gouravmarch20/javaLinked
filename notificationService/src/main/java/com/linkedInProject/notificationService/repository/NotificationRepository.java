package com.linkedInProject.notificationService.repository;
import org.springframework.data.jpa.repository.JpaRepository;
import com.linkedInProject.notificationService.entity.Notification;

public interface NotificationRepository extends JpaRepository<Notification, Long> {
}