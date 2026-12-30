package com.linkedInProject.postService.repository;
import com.linkedInProject.postService.entity.Post;
import org.springframework.data.jpa.repository.JpaRepository;


import java.util.List;
public interface PostRepository extends JpaRepository<Post, Long> {

    List<Post> findByUserIdOrderByCreatedAtDescIdDesc(Long userId);

    List<Post> findAllByOrderByCreatedAtDescIdDesc();

}
