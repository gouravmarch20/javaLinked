package com.linkedInProject.postService.service;

import com.linkedInProject.postService.auth.AuthContextHolder;
import com.linkedInProject.postService.dto.CommentDto;
import com.linkedInProject.postService.entity.Post;
import com.linkedInProject.postService.entity.PostComment;
import com.linkedInProject.postService.exception.BadRequestException;
import com.linkedInProject.postService.exception.ResourceNotFoundException;
import com.linkedInProject.postService.repository.PostCommentRepository;
import com.linkedInProject.postService.repository.PostRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

@Service
@RequiredArgsConstructor
public class PostCommentService {
    private final PostRepository postRepository;
    private final PostCommentRepository commentRepository;

    @Transactional(readOnly = true)
    public List<CommentDto> getComments(Long postId) {
        findPost(postId);
        return commentRepository.findByPost_IdOrderByCreatedAtAscIdAsc(postId).stream()
                .map(this::toDto).toList();
    }

    @Transactional
    public CommentDto createComment(Long postId, String content) {
        if (content == null || content.isBlank() || content.strip().length() > 1000) {
            throw new BadRequestException("Comment must contain 1–1000 characters");
        }
        PostComment comment = new PostComment();
        comment.setPost(findPost(postId));
        comment.setUserId(AuthContextHolder.getCurrentUserId());
        comment.setContent(content.strip());
        return toDto(commentRepository.saveAndFlush(comment));
    }

    private Post findPost(Long postId) {
        return postRepository.findById(postId)
                .orElseThrow(() -> new ResourceNotFoundException("Post not found: " + postId));
    }

    private CommentDto toDto(PostComment comment) {
        return new CommentDto(comment.getId(), comment.getPost().getId(), comment.getUserId(),
                comment.getContent(), comment.getCreatedAt());
    }
}
