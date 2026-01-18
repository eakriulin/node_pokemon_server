# TrueLayer Coding Assignment

A Node.js Pokemon API server with Docker support.

## Prerequisites

- [Docker](https://docs.docker.com/get-docker/)
- [Docker Compose](https://docs.docker.com/compose/install/)

## Option 1: Using Docker Compose (Optional)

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

## Option 2: Using Docker Commands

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
