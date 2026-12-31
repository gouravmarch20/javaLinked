package com.linkedInProject.postService.auth;

import com.linkedInProject.postService.controller.PostCommentController;
import com.linkedInProject.postService.controller.PostController;
import com.linkedInProject.postService.controller.PostLikesController;
import com.linkedInProject.postService.dto.PostDto;
import com.linkedInProject.postService.service.PostCommentService;
import com.linkedInProject.postService.service.PostLikeService;
import com.linkedInProject.postService.service.PostService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Import;
import org.springframework.test.context.junit.jupiter.web.SpringJUnitWebConfig;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.context.WebApplicationContext;
import org.springframework.web.servlet.config.annotation.EnableWebMvc;

import java.util.List;

import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringJUnitWebConfig(PostRoutesTest.Config.class)
class PostRoutesTest {
    @Configuration
    @EnableWebMvc
    @Import({PostController.class, PostCommentController.class, PostLikesController.class,
            WebMvcConfigure.class, RequestInterceptor.class})
    static class Config {
        @Bean PostService postService() { return mock(PostService.class); }
        @Bean PostLikeService postLikeService() { return mock(PostLikeService.class); }
        @Bean PostCommentService postCommentService() { return mock(PostCommentService.class); }
    }

    @Autowired WebApplicationContext context;
    @Autowired PostService posts;
    @Autowired PostLikeService likes;
    @Autowired PostCommentService comments;
    private MockMvc mvc;

    @BeforeEach
    void setUp() {
        reset(posts, likes, comments);
        mvc = MockMvcBuilders.webAppContextSetup(context).build();
    }

    @Test
    void routesDispatchToTheCorrectService() throws Exception {
        when(posts.getFeed()).thenReturn(List.of());
        when(posts.getAllPostsOfUser(8L)).thenReturn(List.of());
        when(posts.getPostById(25L)).thenReturn(new PostDto());

        mvc.perform(auth(get("/posts/feed"))).andExpect(status().isOk());
        mvc.perform(auth(get("/posts").param("userId", "8"))).andExpect(status().isOk());
        mvc.perform(auth(get("/posts/25"))).andExpect(status().isOk());
        mvc.perform(auth(post("/posts").contentType("application/json").content("{\"content\":\"Hello\"}")))
                .andExpect(status().isCreated());
        mvc.perform(auth(post("/posts/25/likes"))).andExpect(status().isNoContent());
        mvc.perform(auth(delete("/posts/25/likes"))).andExpect(status().isNoContent());
        mvc.perform(auth(get("/posts/25/comments"))).andExpect(status().isOk());
        mvc.perform(auth(post("/posts/25/comments").contentType("application/json")
                .content("{\"content\":\"Nice post\"}"))).andExpect(status().isCreated());

        verify(posts).getFeed();
        verify(posts).getAllPostsOfUser(8L);
        verify(posts).getPostById(25L);
        verify(posts).createPost(argThat(request -> "Hello".equals(request.getContent())), eq(1L));
        verify(likes).likePost(25L);
        verify(likes).unlikePost(25L);
        verify(comments).getComments(25L);
        verify(comments).createComment(25L, "Nice post");
    }

    @Test
    void allNewRoutesRequireAuthenticatedUserHeader() throws Exception {
        for (var request : List.of(
                get("/posts/feed"), get("/posts").param("userId", "8"), get("/posts/25"),
                post("/posts"), post("/posts/25/likes"), delete("/posts/25/likes"),
                get("/posts/25/comments"), post("/posts/25/comments"))) {
            mvc.perform(request).andExpect(status().isUnauthorized());
        }
        verifyNoInteractions(posts, likes, comments);
    }

    private MockHttpServletRequestBuilder auth(MockHttpServletRequestBuilder request) {
        return request.header("X-User-Id", "1");
    }
}
