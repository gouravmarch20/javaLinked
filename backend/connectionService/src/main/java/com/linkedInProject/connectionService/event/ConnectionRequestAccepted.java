package com.linkedInProject.connectionService.event;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class ConnectionRequestAccepted {
    private Long senderId;
    private Long receiverId;
}
