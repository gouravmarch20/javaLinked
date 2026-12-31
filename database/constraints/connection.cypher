CREATE CONSTRAINT person_user_id_unique IF NOT EXISTS
FOR (p:Person) REQUIRE p.userId IS UNIQUE;
