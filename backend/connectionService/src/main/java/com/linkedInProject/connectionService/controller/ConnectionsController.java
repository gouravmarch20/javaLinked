package com.linkedInProject.connectionService.controller;


import com.linkedInProject.connectionService.entity.Person;
import com.linkedInProject.connectionService.service.ConnectionsService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import com.linkedInProject.connectionService.dto.PersonDto;

@RestController
@RequestMapping("/core")
@RequiredArgsConstructor

public class ConnectionsController {
    private final ConnectionsService connectionsService;
    @GetMapping("/{userId}/first-degree")
    public ResponseEntity<List<Person>> getFirstDegreeConnections(@PathVariable Long userId){
        List <Person> personList = connectionsService.getFirstDegreeConnectionsOfUser(userId);
        return ResponseEntity.ok(personList);
    }


    @GetMapping("/discover")
    public List<PersonDto> discoverPeople() {
        return connectionsService.discoverPeople();
    }

    @GetMapping("/requests/incoming")
    public List<PersonDto> incomingRequests() {
        return connectionsService.incomingRequests();
    }

    @GetMapping("/requests/outgoing")
    public List<PersonDto> outgoingRequests() {
        return connectionsService.outgoingRequests();
    }

    @PostMapping("/request/{userId}")
    public ResponseEntity<Void> sendConnectionRequest(@PathVariable Long userId) {
        connectionsService.sendConnectionRequest(userId);
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping("/request/{userId}")
    public ResponseEntity<Void> cancelConnectionRequest(@PathVariable Long userId) {
        connectionsService.cancelConnectionRequest(userId);
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping("/connection/{userId}")
    public ResponseEntity<Void> removeConnection(@PathVariable Long userId) {
        connectionsService.removeConnection(userId);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/accept/{userId}")
    public ResponseEntity<Void> acceptConnectionRequest(@PathVariable Long userId) {
        connectionsService.acceptConnectionRequest(userId);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/reject/{userId}")
    public ResponseEntity<Void> rejectConnectionRequest(@PathVariable Long userId) {
        connectionsService.rejectConnectionRequest(userId);
        return ResponseEntity.noContent().build();
    }
}
