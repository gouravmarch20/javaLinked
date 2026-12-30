package com.linkedInProject.postService.service;

import com.linkedInProject.postService.entity.PostCreatedOutboxEvent;
import com.linkedInProject.postService.event.PostCreated;
import com.linkedInProject.postService.repository.PostCreatedOutboxRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.util.concurrent.ExecutionException;

@Component
@RequiredArgsConstructor
@Slf4j
public class PostCreatedOutboxPublisher {

    private final PostCreatedOutboxRepository outboxRepository;
    private final KafkaTemplate<Long, PostCreated> kafkaTemplate;

    @Scheduled(fixedDelay = 5_000)
    public void publishPendingEvents() {
        for (PostCreatedOutboxEvent outboxEvent : outboxRepository.findTop50ByOrderByPostIdAscEventIdAsc()) {
            PostCreated event = outboxEvent.toEvent();
            try {
                kafkaTemplate.send("post_created_topic", event.getUserId(), event).get();
            } catch (InterruptedException exception) {
                Thread.currentThread().interrupt();
                return;
            } catch (ExecutionException | RuntimeException exception) {
                log.warn("Could not publish outbox event {}. It will be retried.", event.getEventId(), exception);
                return;
            }

            outboxRepository.deleteById(event.getEventId());
        }
    }
}
