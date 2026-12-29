package com.linkedInProject.postService.event;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class PostCreated {
    private String eventId;
    private Long postId;
    private Long ownerUserId;
    private Long userId;
    private String content;
}
