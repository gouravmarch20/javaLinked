package com.linkedInProject.postService.repository;

import com.linkedInProject.postService.entity.PostComment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import java.util.List;

public interface PostCommentRepository extends JpaRepository<PostComment, Long> {
    List<PostComment> findByPost_IdOrderByCreatedAtAscIdAsc(Long postId);

    interface CommentCount {
        Long getPostId();
        long getTotal();
    }

    @Query("select c.post.id as postId, count(c) as total from PostComment c group by c.post.id")
    List<CommentCount> countCommentsByPost();
}
