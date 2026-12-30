package com.linkedInProject.notificationService.consumer;

import com.linkedInProject.notificationService.connectionsService.event.ConnectionRequestAccepted;
import com.linkedInProject.notificationService.connectionsService.event.ConnectionRequestSent;
import com.linkedInProject.notificationService.entity.Notification;
import com.linkedInProject.notificationService.service.NotificationService;
import lombok.RequiredArgsConstructor;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class ConnectionsConsumer {
    private final NotificationService notificationService;

    @KafkaListener(topics = "connection_request_sent_topic", containerFactory = "connectionRequestSentListenerFactory")
    public void requestSent(ConnectionRequestSent event) {
        notificationService.addNotification(Notification.builder()
                .userId(event.getReceiverId())
                .message("User #" + event.getSenderId() + " sent you a connection request.")
                .build());
    }

    @KafkaListener(topics = "connection_request_accepted_topic", containerFactory = "connectionRequestAcceptedListenerFactory")
    public void requestAccepted(ConnectionRequestAccepted event) {
        notificationService.addNotification(Notification.builder()
                .userId(event.getSenderId())
                .message("User #" + event.getReceiverId() + " accepted your connection request.")
                .build());
    }
}
