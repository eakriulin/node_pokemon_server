# TrueLayer Coding Assignment

A Node.js (TypeScript) Pokemon API server with Docker support.

## Project Structure

This is a TypeScript-based REST API server built with Express.js.

```text
src/
├── app.ts                       # Express app configuration and setup
├── index.ts                     # Main entry point and dependency injection
├── controllers/                 # HTTP request handlers
│   └── PokemonController.ts     # Pokemon API endpoints (/pokemon/:name, /pokemon/translated/:name)
├── services/                    # App logic layer
│   ├── pokemon/                 # Service that owns Pokemon-related logic
│   ├── apis/                    # External API integrations
│   │   ├── pokeapi/             # Services that deals with PokeAPI communication
│   │   └── funtranslations/     # Services that deals with FunTranslations communication
│   └── cache/                   # Caching service
├── middlewares/                 # Express middleware functions
│   ├── errorHandler.ts          # Global error handling
│   └── validateNoQueryOrBody.ts # Input validation helper
├── errors/                      # Custom error classes
│   ├── HttpError.ts             # Base HTTP error
│   ├── BadRequestError.ts       # 400 errors
│   ├── NotFoundError.ts         # 404 errors
│   └── InternalServerError.ts   # 500 errors
└── shared/                      # Shared utilities
    ├── types.ts                 # TypeScript type definitions
    ├── constants.ts             # Application constants
    └── log.ts                   # Logging utilities

tests/                           # Test suite using Jest and Supertest
```

## Key Design Decisions and Further Considerations

- **Dependency Injection**: Dependencies are manually instantiated and passed explicitly to keep the implementation simple and transparent. In a larger projects, this would be managed by a dedicated DI library.

- **Caching / Storage Strategy**: For simplicity and ease of setup, an in-memory cache is used to memoize third-party API responses. This helps avoid hitting rate-limiting quotas and reduces the latency of our API. It also improves reliability, as the availability of third-party APIs cannot be guaranteed. For a production system, the in-memory cache would be replaced with Redis or even a database (relational or NoSQL) for persistence and horizontal scalability.

- **Retries for Third-Party API Calls**: Implemented retry logic for third-party API calls to handle transient failures.

- **Logging**: For simplicity, logging is implemented using the standard console output. In a production environment, this would be replaced with a structured logging solution (e.g. pino) and integrated with centralized log aggregation.

- **Testing Strategy**: Service-level behavior is tested by mocking third-party API responses. Server behavior is tested by mocking service dependencies. For a production-targeted system, additional end-to-end and integration tests would be added.

- **Input Validation**: Input validation is implemented manually for simplicity. In a larger project, this would likely be replaced with a dedicated validation library.

- **Linting and Formatting**: Linting and formatting tools are intentionally omitted for brevity. In a real-world codebase with multiple contributors, tools such as ESLint and Prettier would be essential to enforce consistency and reduce friction during code reviews.

- **Rate Limiting**: Rate limiting is not implemented in this assignment. A production system should implement IP-based or token-based rate limiting to prevent abuse of the API.

- **Graceful Shutdown**: Graceful shutdown handling is omitted. In production, the application should properly handle termination signals to close connections, flush logs, and clean up resources safely.

## Prerequisites for Running

- [Docker](https://docs.docker.com/get-docker/)
- [Docker Compose](https://docs.docker.com/compose/install/)

## Option 1: Run Using Docker Compose (Optional)

### Running the Server

Start the server on port 3000:

```bash
docker-compose up server
```

The API will be available at `http://localhost:3000`

### Running Tests

Execute the test suite:

```bash
docker-compose run --rm test
```

### Docker Compose Cleanup

Remove containers:

```bash
docker-compose down
```

Remove containers and images:

```bash
docker-compose down --rmi all
```

## Option 2: Run Using Docker Commands

### Build Images

Build the server image:

```bash
docker build -t node-pokemon-server .
```

Build the test image:

```bash
docker build -t node-pokemon-test -f Dockerfile.test .
```

### Run Server

```bash
docker run -d -p 3000:3000 --name node-pokemon-server node-pokemon-server
```

See logs:

```bash
docker logs -f node-pokemon-server
```

### Run Tests

```bash
docker run --rm --name node-pokemon-test node-pokemon-test
```

### Docker Commands Cleanup

Stop and remove containers:

```bash
docker stop node-pokemon-server
docker rm node-pokemon-server
docker rm node-pokemon-test
```

Remove images:

```bash
docker rmi node-pokemon-server node-pokemon-test
```
