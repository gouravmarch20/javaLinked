package com.linkedInProject.notificationService.consumer;

import com.linkedInProject.notificationService.entity.Notification;
import com.linkedInProject.notificationService.postsService.event.PostCreated;
import com.linkedInProject.notificationService.postsService.event.PostLiked;
import com.linkedInProject.notificationService.service.NotificationService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Service;


@Service
@Slf4j
@RequiredArgsConstructor
public class PostsConsumer {

    private final NotificationService notificationService;

    @KafkaListener(topics = "post_created_topic", containerFactory = "postCreatedListenerFactory")
    public void handlePostCreated(PostCreated postCreated) {
        log.info("handlePostCreated: {}", postCreated);

        String message = String.format("Your connection with id: %d has created this post: %s",
                postCreated.getOwnerUserId(), postCreated.getContent());
        String eventId = postCreated.getEventId();
        if (eventId == null) {
            // Events already in Kafka before event IDs were introduced use the same stable ID.
            eventId = "post-created:" + postCreated.getPostId() + ":" + postCreated.getUserId();
        }
        notificationService.addPostCreatedNotification(postCreated.getUserId(), message, eventId);
    }


    @KafkaListener(topics = "post_liked_topic", containerFactory = "postLikedListenerFactory")
    public void handlePostLiked(PostLiked postLiked) {
        log.info("handlePostLiked: {}", postLiked);

        String message = String.format("User with id: %d has liked your post with id: %d",
                postLiked.getLikedByUserId(), postLiked.getPostId());

        Notification notification = Notification.builder()
                .message(message)
                .userId(postLiked.getOwnerUserId())
                .build();
        notificationService.addNotification(notification);
    }
}
