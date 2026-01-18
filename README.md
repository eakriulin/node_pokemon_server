# Docker Guide

This guide explains how to build and run your HTTP server using Docker.

## Prerequisites

Make sure you have Docker installed on your machine:

- **macOS/Windows**: Download Docker Desktop from <https://www.docker.com/products/docker-desktop>
- **Linux**: Install Docker Engine using your package manager

Verify Docker is installed:

```bash
docker --version
```

## Building the Docker Image

Build the Docker image:

   ```bash
   docker build -t node-pokemon-server .
   ```

   This command:

- `-t node-pokemon-server` tags the image with a name
- `.` uses the current directory as build context

## Running the Container

### Run in Background (Detached Mode)

```bash
docker run -d -p 3000:3000 --name node-pokemon-server node-pokemon-server
```

### Run with Custom Port

```bash
docker run -d -p 8080:3000 -e PORT=3000 --name node-pokemon-server node-pokemon-server
```

This maps host port 8080 to container port 3000.

## Managing Containers

### View Running Containers

```bash
docker ps
```

### Stop a Running Container

```bash
docker stop node-pokemon-server
```

### Remove a Container

```bash
docker rm node-pokemon-server
```

### View Container Logs

```bash
docker logs node-pokemon-server
```

### Follow Container Logs in Real-time

```bash
docker logs -f node-pokemon-server
```

## Testing the Application

Once the container is running, test your API:

```bash
# Test basic endpoint
curl http://localhost:3000/pokemon/pikachu

# Test translated endpoint
curl http://localhost:3000/pokemon/translated/pikachu
```

## Image Management

### List Docker Images

```bash
docker images
```

### Remove an Image

```bash
docker rmi node-pokemon-server
```
