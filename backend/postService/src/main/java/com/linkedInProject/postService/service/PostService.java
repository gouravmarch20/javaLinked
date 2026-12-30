package com.linkedInProject.postService.service;

import com.linkedInProject.postService.auth.AuthContextHolder;
import com.linkedInProject.postService.dto.PostCreateRequestDto;
import com.linkedInProject.postService.entity.Post;
import com.linkedInProject.postService.dto.PostDto;
import com.linkedInProject.postService.client.ConnectionsServiceClient;
import com.linkedInProject.postService.dto.PersonDto;
import com.linkedInProject.postService.entity.PostCreatedOutboxEvent;
import com.linkedInProject.postService.repository.PostCreatedOutboxRepository;

import feign.FeignException;
import org.modelmapper.ModelMapper;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.support.TransactionTemplate;
import org.springframework.web.server.ResponseStatusException;
import com.linkedInProject.postService.exception.ResourceNotFoundException;
import com.linkedInProject.postService.repository.PostRepository;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class PostService {

    private final PostRepository postRepository;
    private final ModelMapper modelMapper;
    private final ConnectionsServiceClient connectionsServiceClient;
    private final PostCreatedOutboxRepository outboxRepository;
    private final TransactionTemplate transactionTemplate;

    public PostDto createPost(PostCreateRequestDto postCreateRequestDto, Long userId){
        log.info("Creating post for user with id: {}", userId);

        List<PersonDto> connections;
        try {
            connections = connectionsServiceClient.getFirstDegreeConnections(userId);
        } catch (FeignException exception) {
            log.warn("Connections lookup failed for user {} (Feign status {})", userId, exception.status());
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE,
                    "Could not load connections. Please try again.", exception);
        }
        if (connections == null) {
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE,
                    "Could not load connections. Please try again.");
        }

        return transactionTemplate.execute(status -> {
            Post post = modelMapper.map(postCreateRequestDto, Post.class);
            post.setUserId(userId);
            Post savedPost = postRepository.save(post);

            List<PostCreatedOutboxEvent> events = connections.stream()
                    .map(PersonDto::getUserId)
                    .distinct()
                    .map(recipientId -> new PostCreatedOutboxEvent(savedPost, recipientId))
                    .toList();
            outboxRepository.saveAll(events);

            return modelMapper.map(savedPost, PostDto.class);
        });
    }


    public PostDto getPostById(Long postId) {
        log.info("Getting the post with ID: {}", postId);
                Long userId = AuthContextHolder.getCurrentUserId();
        Post post = postRepository.findById(postId).orElseThrow(() -> new ResourceNotFoundException("Post not found " +
                "with ID: "+postId));
        return modelMapper.map(post, PostDto.class);
    }

    public List<PostDto> getAllPostsOfUser(Long userId) {
        log.info("Getting all the posts of a user with ID: {}", userId);
        List<Post> postList = postRepository.findByUserId(userId);

        return postList
                .stream()
                .map((element) -> modelMapper.map(element, PostDto.class))
                .collect(Collectors.toList());
    }
}
