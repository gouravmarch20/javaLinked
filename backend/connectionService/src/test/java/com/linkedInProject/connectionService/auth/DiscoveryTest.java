package com.linkedInProject.connectionService.auth;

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
        when(repository.incomingRequests(5L)).thenReturn(List.of(person));
        when(repository.outgoingRequests(5L)).thenReturn(List.of());
        ConnectionsService service = new ConnectionsService(repository, null);

        assertEquals(8L, service.discoverPeople().getFirst().userId());
        assertEquals("Alex", service.incomingRequests().getFirst().name());
        assertTrue(service.outgoingRequests().isEmpty());
        verify(repository).discoverPeople(5L);
        verify(repository).incomingRequests(5L);
        verify(repository).outgoingRequests(5L);
    }
}
