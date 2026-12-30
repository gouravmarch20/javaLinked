package com.linkedInProject.connectionService.service;



import java.util.List;

import org.springframework.stereotype.Service;

import com.linkedInProject.connectionService.auth.AuthContextHolder;
import com.linkedInProject.connectionService.entity.Person;
import com.linkedInProject.connectionService.event.ConnectionRequestAccepted;
import com.linkedInProject.connectionService.event.ConnectionRequestSent;
import com.linkedInProject.connectionService.exception.BadRequestException;
import com.linkedInProject.connectionService.repository.PersonRepository;
import org.springframework.kafka.core.KafkaTemplate;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Service
@Slf4j
@RequiredArgsConstructor

public class ConnectionsService {
    private final PersonRepository personRepository;
    private final KafkaTemplate<Long, Object> kafkaTemplate;
    public List<Person> getFirstDegreeConnectionsOfUser(Long userId){
        log.info("Getting first degree connections of user with Id: {} " , userId);
        return personRepository.getFirstDegreeConnections(userId);
    }


    public void sendConnectionRequest(Long receiverId) {
        Long senderId = AuthContextHolder.getCurrentUserId();
        log.info("sending connection request with senderId: {}, receiverId: {}", senderId, receiverId);

        if (senderId.equals(receiverId)) {
            throw new BadRequestException("Both sender and receiver are the same");
        }

        boolean alreadySentRequest = personRepository.connectionRequestExists(senderId, receiverId);
        if (alreadySentRequest) {
            throw new BadRequestException("Connection request already exists, cannot send again");
        }

        boolean alreadyConnected = personRepository.alreadyConnected(senderId, receiverId);
        if (alreadyConnected) {
            throw new BadRequestException("Already connected users, cannot add connection request");
        }

        personRepository.addConnectionRequest(senderId, receiverId);

        kafkaTemplate.send("connection_request_sent_topic", ConnectionRequestSent.builder()
                .senderId(senderId)
                .receiverId(receiverId)
                .build());

        log.info("Successfully sent the connection request");
    }

    public void acceptConnectionRequest(Long senderId) {
        Long receiverId = AuthContextHolder.getCurrentUserId();
        log.info("Accepting a connection request with senderId: {}, receiverId: {}", senderId, receiverId);

        if (senderId.equals(receiverId)) {
            throw new BadRequestException("Both sender and receiver are the same");
        }

        boolean alreadyConnected = personRepository.alreadyConnected(senderId, receiverId);
        if (alreadyConnected) {
            throw new BadRequestException("Already connected users, cannot accept connection request again");
        }

        boolean alreadySentRequest = personRepository.connectionRequestExists(senderId, receiverId);
        if (!alreadySentRequest) {
            throw new BadRequestException("No Connection request exists, cannot accept without request");
        }

        personRepository.acceptConnectionRequest(senderId, receiverId);

        kafkaTemplate.send("connection_request_accepted_topic", ConnectionRequestAccepted.builder()
                .senderId(senderId)
                .receiverId(receiverId)
                .build());

        log.info("Successfully accepted the connection request with senderId: {}, receiverId: {}", senderId, receiverId);

    }

    public void rejectConnectionRequest(Long senderId) {
        Long receiverId = AuthContextHolder.getCurrentUserId();
        log.info("Rejecting a connection request with senderId: {}, receiverId: {}", senderId, receiverId);

        if (senderId.equals(receiverId)) {
            throw new BadRequestException("Both sender and receiver are the same");
        }

        boolean alreadySentRequest = personRepository.connectionRequestExists(senderId, receiverId);
        if (!alreadySentRequest) {
            throw new BadRequestException("No Connection request exists, cannot reject it");
        }

        personRepository.rejectConnectionRequest(senderId, receiverId);

        log.info("Successfully rejected the connection request with senderId: {}, receiverId: {}", senderId,
                receiverId);
    }

}
