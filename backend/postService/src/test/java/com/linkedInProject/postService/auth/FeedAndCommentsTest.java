package com.linkedInProject.postService.auth;

import com.linkedInProject.postService.dto.PostDto;
import com.linkedInProject.postService.entity.Post;
import com.linkedInProject.postService.entity.PostComment;
import com.linkedInProject.postService.exception.BadRequestException;
import com.linkedInProject.postService.repository.PostRepository;
import com.linkedInProject.postService.repository.PostLikeRepository;
import com.linkedInProject.postService.repository.PostCommentRepository;
import com.linkedInProject.postService.service.PostService;
import com.linkedInProject.postService.service.PostCommentService;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.modelmapper.ModelMapper;
import java.util.List;
import java.util.Optional;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class FeedAndCommentsTest {
    private final PostRepository posts = mock(PostRepository.class);
    private final PostLikeRepository likes = mock(PostLikeRepository.class);
    private final PostCommentRepository comments = mock(PostCommentRepository.class);

    @AfterEach
    void clearContext() {
        AuthContextHolder.clear();
    }

    @Test
    void feedCombinesGroupedCountsAndCurrentUsersLikes() {
        AuthContextHolder.setCurrentUserId(8L);
        Post first = new Post();
        first.setId(2L);
        first.setUserId(9L);
        first.setContent("First");
        Post second = new Post();
        second.setId(1L);
        second.setUserId(8L);
        second.setContent("Second");

        when(posts.findAllByOrderByCreatedAtDescIdDesc()).thenReturn(List.of(first, second));
        PostLikeRepository.LikeCount likeCount = mock(PostLikeRepository.LikeCount.class);
        when(likeCount.getPostId()).thenReturn(2L);
        when(likeCount.getTotal()).thenReturn(3L);
        when(likes.countLikesByPost()).thenReturn(List.of(likeCount));
        when(likes.findLikedPostIds(8L)).thenReturn(List.of(2L));
        PostCommentRepository.CommentCount commentCount = mock(PostCommentRepository.CommentCount.class);
        when(commentCount.getPostId()).thenReturn(2L);
        when(commentCount.getTotal()).thenReturn(4L);
        when(comments.countCommentsByPost()).thenReturn(List.of(commentCount));

        PostService service = new PostService(posts, new ModelMapper(), null, null, null, likes, comments);
        List<PostDto> result = service.getFeed();
        assertEquals(2, result.size());
        assertEquals(2L, result.getFirst().getId());
        assertEquals(3, result.getFirst().getLikeCount());
        assertTrue(result.getFirst().isLikedByMe());
        assertEquals(4, result.getFirst().getCommentCount());
        assertFalse(result.getLast().isLikedByMe());
        assertEquals(0, result.getLast().getLikeCount());
        verify(likes, times(1)).countLikesByPost();
        verify(likes, times(1)).findLikedPostIds(8L);
    }

    @Test
    void commentUsesAuthenticatedAuthorAndExistingPost() {
        AuthContextHolder.setCurrentUserId(8L);
        Post post = new Post();
        post.setId(2L);
        when(posts.findById(2L)).thenReturn(Optional.of(post));
        when(comments.saveAndFlush(any(PostComment.class))).thenAnswer(invocation -> {
            PostComment comment = invocation.getArgument(0);
            comment.setId(12L);
            return comment;
        });
        var service = new PostCommentService(posts, comments);
        var result = service.createComment(2L, " Nice update ");
        assertEquals(8L, result.userId());
        assertEquals(2L, result.postId());
        assertEquals("Nice update", result.content());
        assertThrows(BadRequestException.class, () -> service.createComment(2L, "  "));
    }
}
