package com.linkedInProject.notificationService.postsService.event;


import lombok.Data;
@Data

public class PostCreated {
    private String eventId;
    private Long ownerUserId;
    private Long postId;
    private Long userId;
    private String content;
}
