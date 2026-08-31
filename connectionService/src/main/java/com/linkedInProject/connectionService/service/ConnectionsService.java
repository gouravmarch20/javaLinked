package com.linkedInProject.connectionService.service;



import java.util.List;

import org.springframework.stereotype.Service;

import com.linkedInProject.connectionService.entity.Person;
import com.linkedInProject.connectionService.repository.PersonRepository;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Service
@Slf4j
@RequiredArgsConstructor

public class ConnectionsService {
    private final PersonRepository personRepository;
    public List<Person> getFirstDegreeConnectionsOfUser(Long userId){
        log.info("Getting first degree connections of user with Id: {} " , userId);
        return personRepository.getFirstDegreeConnections(userId);
    }
}
