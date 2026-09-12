package com.linkedInProject.postService.service;

import com.linkedInProject.postService.auth.AuthContextHolder;
import com.linkedInProject.postService.dto.PostCreateRequestDto;
import com.linkedInProject.postService.entity.Post;
import com.linkedInProject.postService.dto.PostDto;
import com.linkedInProject.postService.client.ConnectionsServiceClient;
import com.linkedInProject.postService.dto.PersonDto;
import com.linkedInProject.postService.event.PostCreated;

import org.modelmapper.ModelMapper;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Service;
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
    private final KafkaTemplate<Long, PostCreated> kafkaTemplate;

    public PostDto createPost(PostCreateRequestDto postCreateRequestDto, Long userId){
        log.info("Creating post for user with id: {}", userId);

        Post post = modelMapper.map(postCreateRequestDto, Post.class);
        post.setUserId(userId);
        post = postRepository.save(post);

        List<PersonDto> connections = connectionsServiceClient.getFirstDegreeConnections(userId);
        for (PersonDto connection : connections) {
            PostCreated event = PostCreated.builder()
                    .postId(post.getId())
                    .ownerUserId(userId)
                    .userId(connection.getUserId())
                    .content(post.getContent())
                    .build();
            kafkaTemplate.send("post_created_topic", event);
        }

        return modelMapper.map(post, PostDto.class);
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
