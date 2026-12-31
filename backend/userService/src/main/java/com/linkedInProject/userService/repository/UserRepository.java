package com.linkedInProject.userService.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import com.linkedInProject.userService.entity.User;

import java.util.Optional;

public interface UserRepository extends JpaRepository<User , Long> {

    @Query(value = "SELECT * FROM users WHERE lower(btrim(email)) = lower(btrim(?1))", nativeQuery = true)
    Optional<User> findByNormalizedEmail(String email);
}
