package com.linkedInProject.notificationService.repository;

import com.linkedInProject.notificationService.entity.Notification;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.transaction.annotation.Transactional;

public interface NotificationRepository extends JpaRepository<Notification, Long> {

    java.util.List<Notification> findByUserIdOrderByCreatedAtDescIdDesc(Long userId);

    @Transactional
    @Modifying
    @Query(value = """
            INSERT INTO notification (user_id, message, event_id, created_at)
            VALUES (:userId, :message, :eventId, CURRENT_TIMESTAMP)
            ON CONFLICT (event_id) DO NOTHING
            """, nativeQuery = true)
    int insertIfNewEvent(@Param("userId") Long userId, @Param("message") String message,
                         @Param("eventId") String eventId);
}
