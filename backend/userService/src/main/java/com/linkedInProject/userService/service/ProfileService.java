package com.linkedInProject.userService.service;

import com.linkedInProject.userService.dto.ProfileDto;
import com.linkedInProject.userService.dto.ProfileUpdateRequest;
import com.linkedInProject.userService.entity.User;
import com.linkedInProject.userService.exception.BadRequestException;
import com.linkedInProject.userService.exception.ResourceNotFoundException;
import com.linkedInProject.userService.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.net.URI;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ProfileService {
    private final UserRepository userRepository;

    @Transactional(readOnly = true)
    public ProfileDto getProfile(Long userId) {
        return toDto(findUser(userId));
    }

    @Transactional(readOnly = true)
    public List<ProfileDto> getProfiles() {
        return userRepository.findAll(Sort.by("name", "id")).stream().map(this::toDto).toList();
    }

    @Transactional
    public ProfileDto updateProfile(Long authenticatedId, ProfileUpdateRequest request) {
        User user = findUser(authenticatedId);
        user.setHeadline(clean(request.headline(), 120, "Headline"));
        user.setAbout(clean(request.about(), 2000, "About"));
        String url = clean(request.profilePictureUrl(), 1000, "Picture URL");
        if (!url.isEmpty()) {
            try {
                URI uri = URI.create(url);
                if (!"https".equalsIgnoreCase(uri.getScheme()) || uri.getHost() == null || uri.getUserInfo() != null) {
                    throw new IllegalArgumentException();
                }
            } catch (IllegalArgumentException exception) {
                throw new BadRequestException("Profile picture must be a valid HTTPS URL");
            }
        }
        user.setProfilePictureUrl(url);
        return toDto(userRepository.save(user));
    }

    private String clean(String value, int maxLength, String label) {
        String result = value == null ? "" : value.strip();
        if (result.length() > maxLength) throw new BadRequestException(label + " is too long");
        return result;
    }

    private User findUser(Long id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + id));
    }

    private ProfileDto toDto(User user) {
        return new ProfileDto(user.getId(), user.getName(), user.getHeadline(), user.getAbout(), user.getProfilePictureUrl());
    }
}
