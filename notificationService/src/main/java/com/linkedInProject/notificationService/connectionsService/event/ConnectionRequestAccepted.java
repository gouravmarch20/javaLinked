package com.linkedInProject.notificationService.connectionsService.event;

import lombok.Data;

@Data
public class ConnectionRequestAccepted {
    private Long senderId;
    private Long receiverId;
}
