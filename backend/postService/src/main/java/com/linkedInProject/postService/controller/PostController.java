package com.linkedInProject.postService.controller;

import com.linkedInProject.postService.auth.AuthContextHolder;
import com.linkedInProject.postService.dto.PostCreateRequestDto;
import com.linkedInProject.postService.dto.PostDto;
import com.linkedInProject.postService.service.PostService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequiredArgsConstructor
@RequestMapping("/posts")
public class PostController {
    private final PostService postService;

    @PostMapping
    public ResponseEntity<PostDto> createPost(@RequestBody PostCreateRequestDto request) {
        return new ResponseEntity<>(postService.createPost(request, AuthContextHolder.getCurrentUserId()),
                HttpStatus.CREATED);
    }

    @GetMapping("/feed")
    public ResponseEntity<List<PostDto>> getFeed() {
        return ResponseEntity.ok(postService.getFeed());
    }

    @GetMapping("/{postId}")
    public ResponseEntity<PostDto> getPost(@PathVariable Long postId) {
        return ResponseEntity.ok(postService.getPostById(postId));
    }

    @GetMapping
    public ResponseEntity<List<PostDto>> getAllPostsOfUser(@RequestParam Long userId) {
        return ResponseEntity.ok(postService.getAllPostsOfUser(userId));
    }
}
