package com.linkedInProject.connectionService.repository;

import com.linkedInProject.connectionService.dto.NetworkPersonDto;
import com.linkedInProject.connectionService.entity.Person;

import java.util.Optional;
import org.springframework.data.neo4j.repository.Neo4jRepository;
import org.springframework.data.neo4j.repository.query.Query;
import java.util.List;

public interface PersonRepository extends Neo4jRepository<Person, Long> {
    Optional<Person> findByUserId(Long userId);

    @Query("""
            MATCH (me:Person {userId: $userId}), (person:Person)
            WHERE person.userId <> $userId
              AND NOT (me)-[:CONNECTED_TO|REQUESTED_TO]-(person)
            RETURN person ORDER BY person.name, person.userId
            """)
    List<Person> discoverPeople(Long userId);

    @Query("""
            MATCH (sender:Person)-[r:REQUESTED_TO]->(:Person {userId: $userId})
            RETURN DISTINCT sender, r.createdAt AS createdAt, null AS connectedAt ORDER BY sender.name, sender.userId
            """)
    List<NetworkPersonDto> incomingRequests(Long userId);

    @Query("""
            MATCH (:Person {userId: $userId})-[r:REQUESTED_TO]->(receiver:Person)
            RETURN DISTINCT receiver, r.createdAt AS createdAt, null AS connectedAt ORDER BY receiver.name, receiver.userId
            """)
    List<NetworkPersonDto> outgoingRequests(Long userId);

    @Query("MERGE (person:Person {userId: $userId}) SET person.name = $name")
    void upsertPerson(Long userId, String name);

    @Query("MATCH (personA:Person) -[r:CONNECTED_TO]- (personB:Person) " +
            "WHERE personA.userId = $userId " +
            "RETURN personB, null AS createdAt, r.connectedAt AS connectedAt")
    List<NetworkPersonDto> getFirstDegreeConnections(Long userId);

    @Query("RETURN EXISTS((:Person {userId: $senderId})-[:REQUESTED_TO]->(:Person {userId: $receiverId}))")
    boolean connectionRequestExists(Long senderId, Long receiverId);

    @Query("RETURN EXISTS((:Person {userId: $senderId})-[:CONNECTED_TO]-(:Person {userId: $receiverId}))")
    boolean alreadyConnected(Long senderId, Long receiverId);

    @Query("MATCH (sender:Person {userId: $senderId}), (receiver:Person {userId: $receiverId}) " +
            "MERGE (sender)-[req:REQUESTED_TO]->(receiver) ON CREATE SET req.createdAt = toString(datetime())")
    void addConnectionRequest(Long senderId, Long receiverId);

    @Query("MATCH (sender:Person {userId: $senderId})-[r:REQUESTED_TO]->(receiver:Person {userId: $receiverId}) " +
            "DELETE r " +
            "MERGE (sender)-[c:CONNECTED_TO]->(receiver) ON CREATE SET c.connectedAt = toString(datetime())")
    void acceptConnectionRequest(Long senderId, Long receiverId);

    // Requests have a direction. Both reject and cancel reuse this query,
    // with the authenticated user supplied as receiver or sender respectively.
    @Query("""
            MATCH (sender:Person {userId: $senderId})-[r:REQUESTED_TO]->(receiver:Person {userId: $receiverId})
            DELETE r
            """)
    void deleteConnectionRequest(Long senderId, Long receiverId);

    // Connections are mutual; the edge may have been created in either direction.
    @Query("""
            MATCH (me:Person {userId: $userId})-[r:CONNECTED_TO]-(other:Person {userId: $otherUserId})
            DELETE r
            """)
    void removeConnection(Long userId, Long otherUserId);
}
