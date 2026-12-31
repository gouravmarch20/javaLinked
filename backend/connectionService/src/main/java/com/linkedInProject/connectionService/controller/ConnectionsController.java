package com.linkedInProject.connectionService.controller;


import com.linkedInProject.connectionService.dto.NetworkPersonDto;
import com.linkedInProject.connectionService.service.ConnectionsService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import com.linkedInProject.connectionService.dto.PersonDto;

@RestController
@RequestMapping("/connections")
@RequiredArgsConstructor

public class ConnectionsController {
    private final ConnectionsService connectionsService;
    @GetMapping
    public ResponseEntity<List<NetworkPersonDto>> getFirstDegreeConnections(@RequestParam Long userId){
        List<NetworkPersonDto> personList = connectionsService.getFirstDegreeConnectionsOfUser(userId);
        return ResponseEntity.ok(personList);
    }


    @GetMapping("/discover")
    public List<PersonDto> discoverPeople() {
        return connectionsService.discoverPeople();
    }

    @GetMapping("/requests/incoming")
    public List<NetworkPersonDto> incomingRequests() {
        return connectionsService.incomingRequests();
    }

    @GetMapping("/requests/outgoing")
    public List<NetworkPersonDto> outgoingRequests() {
        return connectionsService.outgoingRequests();
    }

    @PostMapping("/requests/{userId}")
    public ResponseEntity<Void> sendConnectionRequest(@PathVariable Long userId) {
        connectionsService.sendConnectionRequest(userId);
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping("/requests/{userId}")
    public ResponseEntity<Void> cancelConnectionRequest(@PathVariable Long userId) {
        connectionsService.cancelConnectionRequest(userId);
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping("/{userId}")
    public ResponseEntity<Void> removeConnection(@PathVariable Long userId) {
        connectionsService.removeConnection(userId);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/requests/{userId}/accept")
    public ResponseEntity<Void> acceptConnectionRequest(@PathVariable Long userId) {
        connectionsService.acceptConnectionRequest(userId);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/requests/{userId}/reject")
    public ResponseEntity<Void> rejectConnectionRequest(@PathVariable Long userId) {
        connectionsService.rejectConnectionRequest(userId);
        return ResponseEntity.noContent().build();
    }
}
