package com.linkedInProject.postService.entity;

import com.linkedInProject.postService.event.PostCreated;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.AccessLevel;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "outbox_events")
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class PostCreatedOutboxEvent {

    @Id
    private String eventId;

    @Column(nullable = false)
    private Long postId;

    @Column(nullable = false)
    private Long ownerUserId;

    @Column(nullable = false)
    private Long recipientUserId;

    @Column(nullable = false)
    private String content;

    public PostCreatedOutboxEvent(Post post, Long recipientUserId) {
        this.eventId = "post-created:" + post.getId() + ":" + recipientUserId;
        this.postId = post.getId();
        this.ownerUserId = post.getUserId();
        this.recipientUserId = recipientUserId;
        this.content = post.getContent();
    }

    public PostCreated toEvent() {
        return PostCreated.builder()
                .eventId(eventId)
                .postId(postId)
                .ownerUserId(ownerUserId)
                .userId(recipientUserId)
                .content(content)
                .build();
    }
}
