package com.linkedInProject.notificationService.controller;

import com.linkedInProject.notificationService.service.NotificationService;
import org.junit.jupiter.api.Test;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import java.util.List;

import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

class NotificationRoutesTest {
    @Test
    void notificationCollectionUsesAuthenticatedRecipient() throws Exception {
        var notifications = mock(NotificationService.class);
        when(notifications.getInbox(8L)).thenReturn(List.of());
        var mvc = MockMvcBuilders.standaloneSetup(new NotificationController(notifications)).build();

        mvc.perform(get("/notifications").header("X-User-Id", "8"))
                .andExpect(status().isOk()).andExpect(content().json("[]"));
        mvc.perform(get("/notifications")).andExpect(status().isBadRequest());
        verify(notifications).getInbox(8L);
        verifyNoMoreInteractions(notifications);
    }
}
