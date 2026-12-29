# Java microservices

After cloning or pulling, create a local environment file if you do not already have one.

~~~sh
cp -n application.env-example application.env
~~~

Fill in the values for the services you plan to run. Use the same fresh JWT signing key for the API gateway and user service. For the uploader, set GCLOUD_SERVICE_ACCOUNT_JSON in the ignored application.env file to the complete Google service-account JSON on one line. You can use jq -c . on the original JSON file to compact it. Preserve the escaped newlines inside the private key and quote the value for your shell.

From the repository root, load your settings before starting a service.

~~~sh
set -a
. ./application.env
set +a
(cd userService && sh mvnw spring-boot:run)
~~~

Repeat the environment-loading commands in each new terminal. For an IDE launch, supply the same environment variables in the run configuration.

The previous credentials are still present in earlier commits. Revoke the exposed Google Cloud key and rotate the Cloudinary secret, database passwords, and JWT signing key if still in use. Users will need to sign in again after the JWT key changes.

## Local service access

Run the gateway, Eureka, and the backend services on the same host. Use the gateway on port 8081 for client requests. The backend HTTP servers and Eureka bind to 127.0.0.1, so other machines can reach the gateway while same-host gateway and Feign calls can still reach the backends. Processes on the same host can also reach those backend ports.

For a container or multi-host deployment, configure backend addresses and Eureka registration for your private network. Publish only the gateway port to clients.
