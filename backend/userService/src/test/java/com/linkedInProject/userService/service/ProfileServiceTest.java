package com.linkedInProject.userService.service;

import com.linkedInProject.userService.dto.ProfileUpdateRequest;
import com.linkedInProject.userService.entity.User;
import com.linkedInProject.userService.exception.BadRequestException;
import com.linkedInProject.userService.repository.UserRepository;
import org.junit.jupiter.api.Test;
import java.util.Optional;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class ProfileServiceTest {
    @Test
    void updatesOnlyEditableFieldsOfAuthenticatedUser() {
        UserRepository repository = mock(UserRepository.class);
        User user = new User();
        user.setId(5L);
        user.setName("Gourav");
        user.setEmail("example@example.com");
        user.setPassword("existing-password-hash");
        when(repository.findById(5L)).thenReturn(Optional.of(user));
        when(repository.save(user)).thenReturn(user);
        var profile = new ProfileService(repository).updateProfile(5L,
                new ProfileUpdateRequest("Developer", "Learning Java", "https://example.com/avatar.png"));

        assertEquals(5L, profile.id());
        assertEquals("Developer", profile.headline());
        assertEquals("Learning Java", profile.about());
        assertEquals("existing-password-hash", user.getPassword());
        assertEquals("example@example.com", user.getEmail());
        verify(repository).findById(5L);
    }

    @Test
    void rejectsNonHttpsImageUrls() {
        UserRepository repository = mock(UserRepository.class);
        when(repository.findById(5L)).thenReturn(Optional.of(new User()));
        assertThrows(BadRequestException.class, () -> new ProfileService(repository).updateProfile(5L,
                new ProfileUpdateRequest("", "", "javascript:alert(1)")));
        verify(repository, never()).save(any());
    }
}
