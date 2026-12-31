// Docker command notes

// Start Docker Desktop. Run these commands from the project root in each new Mac terminal.
// The shortcut lasts for this terminal session. It loads the environment file for Compose automatically.

// cd /Users/gourav/Downloads/code/javaLinked
// alias jldc='docker compose --env-file backend/application.env'
// jldc config -q
// jldc ps -a

// A successful config -q prints nothing. If you skip the shortcut, replace jldc with
// docker compose --env-file backend/application.env in any command below.
// Pick the command for your task. The rows are alternatives, not a script.
// to start whole :: jldc up -d --build
// Manage one application

// Replace user-service with any service name below. Use stop to free RAM temporarily.

// Stop one service and keep its container                           jldc stop user-service
// Start that stopped container                                      jldc start user-service
// Restart only that container                                       jldc restart --no-deps user-service
// Stop and remove just that container                               jldc rm -s user-service
// Bring it back with required dependencies                          jldc up -d user-service
// Apply Compose or environment changes with dependencies already running jldc up -d --no-deps user-service
// Rebuild after Java, pom.xml or Dockerfile changes                 jldc up -d --build --no-deps user-service
// Force a fresh container from the current image                    jldc up -d --force-recreate --no-deps user-service
// Restart two apps                                                  jldc restart --no-deps user-service post-service
// Follow the last 100 log lines and new output                      jldc logs --tail 100 -f user-service
// Open a shell in a running container                               jldc exec user-service sh

// restart reuses the existing configuration and image. Use up for changed settings and
// up --build for changed Java code. Omit --no-deps if dependencies need to start too.
// Press Ctrl+C to leave a log stream. Type exit to leave a container shell.

// Manage the full backend and infrastructure

// First run or rebuild all application images and start in background jldc up -d --build
// Start missing services and apply changed settings                 jldc up -d
// Stop everything and keep containers for later                     jldc stop
// Resume existing containers                                        jldc start
// Restart existing containers                                       jldc restart
// Remove the project containers and network                         jldc down
// Download infrastructure images                                    jldc pull postgres neo4j zookeeper kafka
// List project images                                               jldc images
// List all project containers including stopped ones                jldc ps -a
// Follow combined logs                                              jldc logs -f --tail 50
// Check Docker disk usage across all projects                       docker system df

// Data safety. For daily shutdown use jldc stop. A normal down keeps the named
// PostgreSQL and Neo4j volumes. Adding -v deletes those volumes and their data.
// Kafka and ZooKeeper lack named data volumes here. Removing their containers can
// lose access to messages and metadata. Avoid removing either if you need that data.
// The React frontend runs separately with npm run dev in frontend/.

// Check Kafka, ZooKeeper and RAM

// After changing heap settings, apply them together. This can briefly interrupt messaging.
// Run the checks after both containers report healthy.

// jldc up -d zookeeper kafka
// jldc ps -a zookeeper kafka
// jldc logs --tail 50 zookeeper kafka
// jldc exec kafka kafka-topics --bootstrap-server localhost:9092 --list
// jldc exec kafka printenv KAFKA_HEAP_OPTS
// jldc exec zookeeper printenv KAFKA_HEAP_OPTS
// docker stats --no-stream ln-kafka ln-zookeeper

// The environment checks show configured heap options. Docker stats shows total container
// memory. Compare readings under similar workloads after startup. Use jldc stats --no-stream
// for all running project services or jldc stats for live monitoring.

// Service names

// Compose uses the first column. Direct Docker commands such as docker logs ln-user-service
// use the second. Run jldc config --services to list the current names.

// Compose service                                                   Container
// postgres                                                        ln-postgres
// neo4j                                                           ln-neo4j
// zookeeper                                                       ln-zookeeper
// kafka                                                           ln-kafka
// eureka                                                          ln-eureka
// user-service                                                    ln-user-service
// post-service                                                    ln-post-service
// connection-service                                              ln-connection-service
// notification-service                                            ln-notification-service
// uploader-service                                                ln-uploader-service
// api-gateway                                                     ln-api-gateway
