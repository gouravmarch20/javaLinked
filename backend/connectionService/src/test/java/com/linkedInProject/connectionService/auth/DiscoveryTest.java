package com.linkedInProject.connectionService.auth;

import com.linkedInProject.connectionService.dto.NetworkPersonDto;
import com.linkedInProject.connectionService.entity.Person;
import com.linkedInProject.connectionService.repository.PersonRepository;
import com.linkedInProject.connectionService.service.ConnectionsService;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import java.util.List;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class DiscoveryTest {
    @AfterEach
    void clearContext() {
        AuthContextHolder.clear();
    }

    @Test
    void discoveryAndPendingRequestsUseAuthenticatedIdentity() {
        AuthContextHolder.setCurrentUserId(5L);
        PersonRepository repository = mock(PersonRepository.class);
        Person person = new Person();
        person.setUserId(8L);
        person.setName("Alex");
        when(repository.discoverPeople(5L)).thenReturn(List.of(person));
        var request = new NetworkPersonDto(1L, 8L, "Alex", "2026-12-30T14:49:00Z", null);
        when(repository.incomingRequests(5L)).thenReturn(List.of(request));
        when(repository.outgoingRequests(5L)).thenReturn(List.of());
        ConnectionsService service = new ConnectionsService(repository, null);

        assertEquals(8L, service.discoverPeople().getFirst().userId());
        assertEquals(request, service.incomingRequests().getFirst());
        assertTrue(service.outgoingRequests().isEmpty());
        verify(repository).discoverPeople(5L);
        verify(repository).incomingRequests(5L);
        verify(repository).outgoingRequests(5L);
    }
}
