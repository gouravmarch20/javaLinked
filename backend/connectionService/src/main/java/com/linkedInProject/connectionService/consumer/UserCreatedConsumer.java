package com.linkedInProject.connectionService.consumer;

import com.linkedInProject.connectionService.entity.Person;
import com.linkedInProject.connectionService.event.UserCreated;
import com.linkedInProject.connectionService.repository.PersonRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Service;

@Service
@Slf4j
@RequiredArgsConstructor
public class UserCreatedConsumer {

    private final PersonRepository personRepository;

    @KafkaListener(topics = "user_created_topic", containerFactory = "userCreatedListenerFactory")
    public void handleUserCreated(UserCreated userCreated) {
        log.info("Creating Person node for userId: {}", userCreated.getUserId());
        Person person = new Person();
        person.setUserId(userCreated.getUserId());
        person.setName(userCreated.getName());
        personRepository.save(person);
    }
}
