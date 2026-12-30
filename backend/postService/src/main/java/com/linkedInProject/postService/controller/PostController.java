package com.linkedInProject.postService.controller;


import com.linkedInProject.postService.auth.AuthContextHolder;
import com.linkedInProject.postService.dto.PostCreateRequestDto;
import com.linkedInProject.postService.dto.PostDto;

import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import com.linkedInProject.postService.service.PostService;


import java.util.List;

@RestController
@RequiredArgsConstructor
@RequestMapping("/core")
public class PostController {
    private  final  PostService postService;
    @PostMapping
    public ResponseEntity<PostDto> createPost(@RequestBody PostCreateRequestDto postCreateRequestDto , HttpServletRequest httpServletRequest){
        PostDto postDto = postService.createPost(postCreateRequestDto , AuthContextHolder.getCurrentUserId());
        return  new ResponseEntity<>(postDto , HttpStatus.CREATED);

    }
    @GetMapping("/feed")
    public ResponseEntity<List<PostDto>> getFeed() {
        return ResponseEntity.ok(postService.getFeed());
    }

    @GetMapping("/{postId}")
    public ResponseEntity<PostDto> getPost(@PathVariable Long postId){
        PostDto postDto = postService.getPostById(postId);
        return  ResponseEntity.ok(postDto);
    }
    //
    @GetMapping("/post/{userId}/allPosts")
    public  ResponseEntity<List<PostDto>> getAllPostsOfUser(@PathVariable Long userId){
        List <PostDto> posts = postService.getAllPostsOfUser(userId);
        return  ResponseEntity.ok(posts);
    }
}

//GET http://localhost:8080/api/v1/posts/core/post/1/allPosts

// DELETE http://localhost:8080/api/v1/posts/likes/2

