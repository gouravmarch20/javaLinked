package com.linkedInProject.postService.repository;

import com.linkedInProject.postService.entity.PostLike;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;

public interface PostLikeRepository extends JpaRepository<PostLike , Long> {
    interface LikeCount {
        Long getPostId();
        long getTotal();
    }

    // A single GROUP BY query for all posts, rather than one query per card.
    @Query("select l.postId as postId, count(l) as total from PostLike l group by l.postId")
    List<LikeCount> countLikesByPost();

    @Query("select l.postId from PostLike l where l.userId = :userId")
    List<Long> findLikedPostIds(@Param("userId") Long userId);

    boolean existsByUserIdAndPostId(Long userId, Long postId);

    void deleteByUserIdAndPostId(Long userId, Long postId);

}
