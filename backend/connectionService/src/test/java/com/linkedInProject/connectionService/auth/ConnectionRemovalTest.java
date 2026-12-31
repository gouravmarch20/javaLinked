package com.linkedInProject.connectionService.auth;

import com.linkedInProject.connectionService.controller.ConnectionsController;
import com.linkedInProject.connectionService.exception.BadRequestException;
import com.linkedInProject.connectionService.repository.PersonRepository;
import com.linkedInProject.connectionService.service.ConnectionsService;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

class ConnectionRemovalTest {
    private PersonRepository repository;
    private ConnectionsService service;

    @BeforeEach
    void setUp() {
        AuthContextHolder.setCurrentUserId(5L);
        repository = mock(PersonRepository.class);
        service = new ConnectionsService(repository, null);
    }

    @AfterEach
    void clearContext() {
        AuthContextHolder.clear();
    }

    @Test
    void cancelTargetsOnlyTheAuthenticatedUsersOutgoingRequest() {
        service.cancelConnectionRequest(8L);
        verify(repository).deleteConnectionRequest(5L, 8L);
        verifyNoMoreInteractions(repository);
    }

    @Test
    void rejectingIncomingRequestUsesTheOppositeDirection() {
        when(repository.connectionRequestExists(8L, 5L)).thenReturn(true);
        service.rejectConnectionRequest(8L);
        verify(repository).deleteConnectionRequest(8L, 5L);
        verify(repository, never()).deleteConnectionRequest(5L, 8L);
    }

    @Test
    void removeTargetsTheAuthenticatedUsersConnection() {
        service.removeConnection(8L);
        verify(repository).removeConnection(5L, 8L);
        verifyNoMoreInteractions(repository);
    }

    @Test
    void selfDeletionIsRejectedBeforeAccessingDatabase() {
        assertThrows(BadRequestException.class, () -> service.cancelConnectionRequest(5L));
        assertThrows(BadRequestException.class, () -> service.removeConnection(5L));
        verifyNoInteractions(repository);
    }

    @Test
    void deleteEndpointsReturnNoContentEvenWhenRepeated() throws Exception {
        MockMvc mvc = MockMvcBuilders.standaloneSetup(new ConnectionsController(service)).build();
        for (int i = 0; i < 2; i++) {
            mvc.perform(delete("/connections/requests/8")).andExpect(status().isNoContent());
            mvc.perform(delete("/connections/8")).andExpect(status().isNoContent());
        }
        verify(repository, times(2)).deleteConnectionRequest(5L, 8L);
        verify(repository, times(2)).removeConnection(5L, 8L);
    }
}
