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
import java.util.Map;
import java.util.HashSet;
import java.util.Set;
import com.linkedInProject.postService.repository.PostLikeRepository;
import com.linkedInProject.postService.repository.PostCommentRepository;
import com.linkedInProject.postService.exception.BadRequestException;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Slf4j
public class PostService {

    private final PostRepository postRepository;
    private final ModelMapper modelMapper;
    private final ConnectionsServiceClient connectionsServiceClient;
    private final PostCreatedOutboxRepository outboxRepository;
    private final TransactionTemplate transactionTemplate;
    private final PostLikeRepository postLikeRepository;
    private final PostCommentRepository postCommentRepository;

    public PostDto createPost(PostCreateRequestDto postCreateRequestDto, Long userId){
        if (postCreateRequestDto.getContent() == null || postCreateRequestDto.getContent().isBlank()
                || postCreateRequestDto.getContent().strip().length() > 255) {
            throw new BadRequestException("Post must contain 1–255 characters");
        }
        postCreateRequestDto.setContent(postCreateRequestDto.getContent().strip());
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


    @Transactional(readOnly = true)
    public List<PostDto> getFeed() {
        return enrichPosts(postRepository.findAllByOrderByCreatedAtDescIdDesc());
    }

    @Transactional(readOnly = true)
    public PostDto getPostById(Long postId) {
        Post post = postRepository.findById(postId)
                .orElseThrow(() -> new ResourceNotFoundException("Post not found with ID: " + postId));
        return enrichPosts(List.of(post)).getFirst();
    }

    @Transactional(readOnly = true)
    public List<PostDto> getAllPostsOfUser(Long userId) {
        return enrichPosts(postRepository.findByUserIdOrderByCreatedAtDescIdDesc(userId));
    }

    // Four queries for the feed: posts, grouped likes, my likes, grouped comments.
    private List<PostDto> enrichPosts(List<Post> posts) {
        if (posts.isEmpty()) return List.of();
        Map<Long, Long> likes = postLikeRepository.countLikesByPost().stream()
                .collect(Collectors.toMap(PostLikeRepository.LikeCount::getPostId,
                        PostLikeRepository.LikeCount::getTotal));
        Set<Long> likedByMe = new HashSet<>(postLikeRepository.findLikedPostIds(AuthContextHolder.getCurrentUserId()));
        Map<Long, Long> comments = postCommentRepository.countCommentsByPost().stream()
                .collect(Collectors.toMap(PostCommentRepository.CommentCount::getPostId,
                        PostCommentRepository.CommentCount::getTotal));
        return posts.stream().map(post -> {
            PostDto dto = modelMapper.map(post, PostDto.class);
            dto.setLikeCount(likes.getOrDefault(post.getId(), 0L));
            dto.setLikedByMe(likedByMe.contains(post.getId()));
            dto.setCommentCount(comments.getOrDefault(post.getId(), 0L));
            return dto;
        }).toList();
    }
}
