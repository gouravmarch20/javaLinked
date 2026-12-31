# Database setup

PostgreSQL migrations live in each service's `src/main/resources/db/migration`.
Spring Boot runs Flyway before Hibernate validates the schema. Keep the existing
database volumes. From the repository root, with infrastructure running, use

```sh
docker compose --env-file backend/application.env up -d --build --no-deps user-service post-service notification-service
docker compose --env-file backend/application.env logs --tail 100 user-service post-service notification-service
```

| Database | History table | Expected latest version |
| --- | --- | --- |
| ln-userDB | flyway_user_history | 2 |
| ln-postDB | flyway_post_history | 3 |
| ln-notificationDB | flyway_notification_history | 2 |

For an existing schema without history, Flyway automatically baselines at 0 and
then runs V1 onward. Verify the target database before first startup and back
up valuable data. The first migrations support empty databases and the existing
javaLinked schema. If old rows violate a constraint, review the failing rows
before retrying. Never edit applied migrations. Add the next numbered file,
for example `V4__add_post_visibility.sql` for postService.

Neo4j remains separate. Run `connection.cypher` in Neo4j Browser for a fresh graph.
