package com.linkedInProject.connectionService.repository;

import com.linkedInProject.connectionService.entity.Person;

import java.util.Optional;
import org.springframework.data.neo4j.repository.Neo4jRepository;
import org.springframework.data.neo4j.repository.query.Query;
import java.util.List;

public interface PersonRepository extends Neo4jRepository<Person, Long> {
    Optional<Person> findByUserId(Long userId);

    @Query("MATCH (personA:Person) -[:CONNECTED_TO]- (personB:Person) " +
            "WHERE personA.userId = $userId " +
            "RETURN personB")
    List<Person> getFirstDegreeConnections(Long userId);

    @Query("RETURN EXISTS((:Person {userId: $senderId})-[:REQUESTED_TO]->(:Person {userId: $receiverId}))")
    boolean connectionRequestExists(Long senderId, Long receiverId);

    @Query("RETURN EXISTS((:Person {userId: $senderId})-[:CONNECTED_TO]-(:Person {userId: $receiverId}))")
    boolean alreadyConnected(Long senderId, Long receiverId);

    @Query("MATCH (sender:Person {userId: $senderId}), (receiver:Person {userId: $receiverId}) " +
            "CREATE (sender)-[:REQUESTED_TO]->(receiver)")
    void addConnectionRequest(Long senderId, Long receiverId);

    @Query("MATCH (sender:Person {userId: $senderId})-[r:REQUESTED_TO]->(receiver:Person {userId: $receiverId}) " +
            "DELETE r " +
            "CREATE (sender)-[:CONNECTED_TO]->(receiver)")
    void acceptConnectionRequest(Long senderId, Long receiverId);

    @Query("MATCH (sender:Person {userId: $senderId})-[r:REQUESTED_TO]->(receiver:Person {userId: $receiverId}) " +
            "DELETE r")
    void rejectConnectionRequest(Long senderId, Long receiverId);
}
