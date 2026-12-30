package com.linkedInProject.postService.repository;

import com.linkedInProject.postService.entity.PostCreatedOutboxEvent;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface PostCreatedOutboxRepository extends JpaRepository<PostCreatedOutboxEvent, String> {

    List<PostCreatedOutboxEvent> findTop50ByOrderByPostIdAscEventIdAsc();
}
