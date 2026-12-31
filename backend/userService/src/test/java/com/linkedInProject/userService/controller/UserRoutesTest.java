package com.linkedInProject.userService.controller;

import com.linkedInProject.userService.service.AuthService;
import com.linkedInProject.userService.service.ProfileService;
import com.linkedInProject.userService.dto.ProfileUpdateRequest;
import org.junit.jupiter.api.Test;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

class UserRoutesTest {
    @Test
    void authAndUserRoutesDispatchToTheCorrectService() throws Exception {
        var auth = mock(AuthService.class);
        var profiles = mock(ProfileService.class);
        var mvc = MockMvcBuilders.standaloneSetup(new UserController(auth), new ProfileController(profiles)).build();
        when(auth.login(any())).thenReturn("sample-token");

        mvc.perform(post("/auth/signup").contentType("application/json")
                .content("{\"name\":\"Alex\",\"email\":\"alex@example.com\",\"password\":\"Example123\"}"))
                .andExpect(status().isCreated());
        mvc.perform(post("/auth/login").contentType("application/json")
                .content("{\"email\":\"alex@example.com\",\"password\":\"Example123\"}"))
                .andExpect(status().isOk()).andExpect(content().string("sample-token"));
        mvc.perform(get("/users").header("X-User-Id", "1")).andExpect(status().isOk());
        mvc.perform(get("/users/8").header("X-User-Id", "1")).andExpect(status().isOk());
        mvc.perform(get("/users/me").header("X-User-Id", "1")).andExpect(status().isOk());
        mvc.perform(put("/users/me").header("X-User-Id", "1").contentType("application/json")
                .content("{\"headline\":\"Developer\",\"about\":\"\",\"profilePictureUrl\":\"\"}"))
                .andExpect(status().isOk());

        verify(auth).signUp(argThat(r -> "Alex".equals(r.getName())));
        verify(auth).login(argThat(r -> "alex@example.com".equals(r.getEmail())));
        verify(profiles).getProfiles();
        verify(profiles).getProfile(8L);
        verify(profiles).getProfile(1L);
        verify(profiles).updateProfile(1L, new ProfileUpdateRequest("Developer", "", ""));
        mvc.perform(get("/users/me")).andExpect(status().isBadRequest());
        mvc.perform(put("/users/me").contentType("application/json").content("{}"))
                .andExpect(status().isBadRequest());
        verifyNoMoreInteractions(profiles);
    }
}
