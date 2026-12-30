# Java microservices

After cloning or pulling, create a local environment file if you do not already have one.

~~~sh
cp -n application.env-example backend/application.env
~~~

Fill in the values for the services you plan to run. Use the same fresh JWT signing key for the API gateway and user service. For image uploads, set `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET` in the ignored `backend/application.env` file.

From the repository root, load your settings before starting a service.

~~~sh
set -a
. ./backend/application.env
set +a
(cd backend/userService && sh mvnw spring-boot:run)
~~~

Repeat the environment-loading commands in each new terminal. For an IDE launch, supply the same environment variables in the run configuration.

The previous credentials are still present in earlier commits. Revoke the exposed Google Cloud key and rotate the Cloudinary secret, database passwords, and JWT signing key if still in use. Users will need to sign in again after the JWT key changes.

## Local service access

Run the gateway, Eureka, and the backend services on the same host. Use the gateway on port 8081 for client requests. The backend HTTP servers and Eureka bind to 127.0.0.1, so other machines can reach the gateway while same-host gateway and Feign calls can still reach the backends. Processes on the same host can also reach those backend ports.

For a container or multi-host deployment, configure backend addresses and Eureka registration for your private network. Publish only the gateway port to clients.

## Docker Compose

From the repository root, start the services using the backend environment file.

~~~sh
docker compose --env-file backend/application.env up --build
~~~

## Network Lab: frontend + backend

The frontend uses React, React Router, Tailwind CSS, Vite, and Lucide icons.
It provides an original professional-network interface with separate routed pages,
while the Spring Boot APIs and services remain unchanged.

1. Start the backend and infrastructure from the repository root:

   ~~~sh
   docker compose --env-file backend/application.env up --build
   ~~~

2. In another terminal, install dependencies and start the frontend (Node.js 18+):

   ~~~sh
   cd frontend
   npm ci
   npm run dev
   ~~~

3. Open http://localhost:5173. Vite proxies `/api/v1/*` requests to the gateway
   on port 8081, so no CORS configuration is needed. To use a different gateway,
   set `GATEWAY_URL` when launching Vite.
   The gateway verifies the JWT and forwards the authenticated user ID. Direct
   service ports are for trusted local development only; do not expose them publicly.
   Do not deploy this development Compose configuration as-is to production.

### Frontend pages

| Route | Page |
| --- | --- |
| /login, /signup | Authentication |
| /feed | All posts, publishing, likes, comments |
| /people | Discover people |
| /connections | Accepted connections and removal |
| /requests | Incoming/outgoing requests, accept, decline, cancel |
| /notifications | Inbox |
| /profile/me, /profile/:userId | View and edit profile, upload picture |

React Router handles URL navigation and protected routes. Context manages
authentication and network data. Pages call feature hooks in `frontend/src/hooks`.
The modules in `frontend/src/services` own the endpoints and HTTP methods.
A shared Axios client in `frontend/src/api/client.js` attaches JWTs to protected
requests, unwraps responses, and handles session expiry. Reusable UI lives
in `frontend/src/components`. Build the frontend with
`npm run build` and serve the production build locally with `npm run preview`.

### API learning map

All paths below are relative to `http://localhost:8081/api/v1`. Except for
signup and login, provide `Authorization: Bearer <token>`. The login endpoint
returns the token as plain text.

| Feature | Method and path | Where to learn |
| --- | --- | --- |
| Signup | POST /users/auth/signup | BCrypt, JPA, Kafka user-created event |
| Login | POST /users/auth/login | JWT generation and gateway validation |
| Feed (all posts) | GET /posts/core/feed | JPA ordering, grouped count projections |
| Create post | POST /posts/core | Transactional outbox, Feign, Kafka |
| One user's posts | GET /posts/core/post/{userId}/allPosts | Derived repository query with DTOs |
| Like / unlike | POST /posts/likes/{postId}, DELETE /posts/likes/{postId} | Transaction and duplicate validation |
| Comments | GET /posts/core/{postId}/comments, POST /posts/core/{postId}/comments | Many-to-one association, DTO mapping |
| Discover | GET /connections/core/discover | Cypher relationship exclusion |
| Incoming/outgoing requests | GET /connections/core/requests/incoming, GET /connections/core/requests/outgoing | Directional graph queries |
| Send / accept / decline | POST /connections/core/request/{userId}, /accept/{userId}, /reject/{userId} (same prefix) | Neo4j mutations, Kafka events |
| My connections | GET /connections/core/{userId}/first-degree | Undirected graph traversal |
| Cancel sent request | DELETE /connections/core/request/{userId} | Delete only the authenticated sender's outgoing edge |
| Remove connection | DELETE /connections/core/connection/{userId} | Delete a mutual relationship in either direction |
| Profile directory | GET /users/profiles | DTO projections; no password or email exposed |
| View profile | GET /users/profiles/{userId} | Read |
| Own profile update | GET /users/profiles/me, PUT /users/profiles/me | Authenticated ownership, validation |
| Upload image | POST /uploads/file (multipart field: file) | Cloudinary; image files <= 5 MB |
| Inbox | GET /notifications/inbox | Kafka consumers, recipient-scoped query |

Create post and comment accept JSON `{"content":"Hello"}`. The profile update
accepts `{"headline":"Java developer","about":"Learning Spring Boot","profilePictureUrl":""}`.
The profile form uploads the image first, then saves its HTTPS URL in the user record.
Signup name and email remain fixed; headline, about, and profile picture are editable.

The feed returns every post, newest first. Each post includes `likeCount`,
`likedByMe`, and `commentCount`; the service retrieves grouped counts instead
of querying each post individually. Discovery returns all eligible people;
both screens use the shared React pagination component in
`frontend/src/components/PaginatedList.jsx` (calculations in `pagination.js`). It displays seven items per page,
with numbered pages and Previous/Next controls. The APIs still return all
results; navigating between pages requires no new request. There is no fixed
list height. Run `cd frontend && npm test` to test the pagination logic.

### Try the event-driven flow

1. Sign up as two different users (use separate browser tabs/windows).
2. Refresh discovery after the Kafka user-created event is consumed.
3. Send a request from the first user and accept it from the second.
4. Publish a post, like it and write a comment from the other account.
5. Refresh the inbox to see notifications from the request, acceptance, connected
   users' posts, and likes. Notifications are asynchronous.
6. Edit your profile and optionally upload a profile picture (Cloudinary requires
   valid credentials).

For older signup records missing a Neo4j Person node, the user-created consumer
uses an idempotent MERGE and a fresh consumer group reads from earliest available
Kafka offsets. Already committed offsets are not reset.

Both DELETE endpoints use the authenticated user ID and return HTTP 204. Repeating a DELETE is safe; when the relationship is already absent, nothing changes. Removing or cancelling does not delete either user or their posts.

### Run focused unit tests without starting databases

From each relevant backend service directory, run the following:

- postService: `./mvnw -Dtest=FeedAndCommentsTest test`
- userService: `./mvnw -Dtest=ProfileServiceTest test`
- connectionService: `./mvnw -Dtest=DiscoveryTest,ConnectionRemovalTest test`
- notificationService: `./mvnw -Dtest=ConnectionsConsumerTest test`

These tests use mocked repositories to exercise service behavior. The PostgreSQL
queries, Neo4j queries, Kafka delivery and Cloudinary uploads still need a live-stack
integration check.
