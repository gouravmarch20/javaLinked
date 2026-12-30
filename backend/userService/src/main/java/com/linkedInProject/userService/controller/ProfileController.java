package com.linkedInProject.userService.controller;

import com.linkedInProject.userService.dto.ProfileDto;
import com.linkedInProject.userService.dto.ProfileUpdateRequest;
import com.linkedInProject.userService.service.ProfileService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/profiles")
@RequiredArgsConstructor
public class ProfileController {
    private final ProfileService profileService;

    @GetMapping
    public List<ProfileDto> getProfiles() {
        return profileService.getProfiles();
    }

    @GetMapping("/me")
    public ProfileDto getMyProfile(@RequestHeader("X-User-Id") Long userId) {
        return profileService.getProfile(userId);
    }

    @GetMapping("/{userId}")
    public ProfileDto getProfile(@PathVariable Long userId) {
        return profileService.getProfile(userId);
    }

    // The gateway sets this header from the validated JWT, never from the request body.
    @PutMapping("/me")
    public ProfileDto updateMyProfile(@RequestHeader("X-User-Id") Long userId,
                                      @RequestBody ProfileUpdateRequest request) {
        return profileService.updateProfile(userId, request);
    }
}
