package com.linkedInProject.notificationService.connectionsService.event;

import lombok.Data;

@Data
public class ConnectionRequestSent {
    private Long senderId;
    private Long receiverId;
}
