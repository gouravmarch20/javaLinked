package com.linkedInProject.connectionService.auth;

import com.linkedInProject.connectionService.controller.ConnectionsController;
import com.linkedInProject.connectionService.service.ConnectionsService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Import;
import org.springframework.test.context.junit.jupiter.web.SpringJUnitWebConfig;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.context.WebApplicationContext;
import org.springframework.web.servlet.config.annotation.EnableWebMvc;

import java.util.List;

import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringJUnitWebConfig(ConnectionRoutesTest.Config.class)
class ConnectionRoutesTest {
    @Configuration
    @EnableWebMvc
    @Import({ConnectionsController.class, WebMvcConfigure.class, RequestInterceptor.class})
    static class Config {
        @Bean ConnectionsService connectionsService() { return mock(ConnectionsService.class); }
    }

    @Autowired WebApplicationContext context;
    @Autowired ConnectionsService connections;
    private MockMvc mvc;

    @BeforeEach
    void setUp() {
        reset(connections);
        mvc = MockMvcBuilders.webAppContextSetup(context).build();
    }

    @Test
    void newRoutesDispatchToTheCorrectService() throws Exception {
        mvc.perform(auth(get("/connections").param("userId", "1"))).andExpect(status().isOk());
        mvc.perform(auth(get("/connections/discover"))).andExpect(status().isOk());
        mvc.perform(auth(get("/connections/requests/incoming"))).andExpect(status().isOk());
        mvc.perform(auth(get("/connections/requests/outgoing"))).andExpect(status().isOk());
        mvc.perform(auth(post("/connections/requests/8"))).andExpect(status().isNoContent());
        mvc.perform(auth(post("/connections/requests/8/accept"))).andExpect(status().isNoContent());
        mvc.perform(auth(post("/connections/requests/8/reject"))).andExpect(status().isNoContent());
        mvc.perform(auth(delete("/connections/requests/8"))).andExpect(status().isNoContent());
        mvc.perform(auth(delete("/connections/8"))).andExpect(status().isNoContent());

        verify(connections).getFirstDegreeConnectionsOfUser(1L);
        verify(connections).discoverPeople();
        verify(connections).incomingRequests();
        verify(connections).outgoingRequests();
        verify(connections).sendConnectionRequest(8L);
        verify(connections).acceptConnectionRequest(8L);
        verify(connections).rejectConnectionRequest(8L);
        verify(connections).cancelConnectionRequest(8L);
        verify(connections).removeConnection(8L);
    }

    @Test
    void newRoutesRequireAuthenticatedUserHeader() throws Exception {
        for (var request : List.of(get("/connections").param("userId", "1"), get("/connections/discover"),
                get("/connections/requests/incoming"), get("/connections/requests/outgoing"),
                post("/connections/requests/8"), post("/connections/requests/8/accept"),
                post("/connections/requests/8/reject"), delete("/connections/requests/8"), delete("/connections/8"))) {
            mvc.perform(request).andExpect(status().isUnauthorized());
        }
        verifyNoInteractions(connections);
    }

    private MockHttpServletRequestBuilder auth(MockHttpServletRequestBuilder request) {
        return request.header("X-User-Id", "1");
    }
}
