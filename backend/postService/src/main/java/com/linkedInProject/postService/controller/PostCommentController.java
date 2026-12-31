package com.linkedInProject.postService.controller;

import com.linkedInProject.postService.dto.CommentDto;
import com.linkedInProject.postService.dto.CommentRequest;
import com.linkedInProject.postService.service.PostCommentService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequiredArgsConstructor
@RequestMapping("/posts/{postId}/comments")
public class PostCommentController {
    private final PostCommentService commentService;

    @GetMapping
    public List<CommentDto> getComments(@PathVariable Long postId) {
        return commentService.getComments(postId);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public CommentDto createComment(@PathVariable Long postId, @RequestBody CommentRequest request) {
        return commentService.createComment(postId, request.content());
    }
}
