# CodeSyncAI(CodeForge Runner)

**A secure online code execution platform prototype built with MERN, Monaco Editor, Docker, and real-time streaming.**

CodeForge Runner is a lightweight Replit/Judge0-style developer tool where users can write code, choose a language, execute it inside disposable Docker containers, and watch stdout/stderr stream back live in a terminal-style UI.

The system focuses on practical engineering concerns behind online judges and browser-based IDEs: sandboxed execution, container orchestration, real-time streams, API design, developer-tool UX, and security-aware backend architecture.

## Key Engineering Areas

CodeForge Runner brings together several production-style concerns in one application:

- Secure execution of untrusted user code
- Disposable Docker container orchestration from Node.js
- Real-time output streaming with Socket.IO
- Resource limits for CPU, memory, processes, runtime, and output volume
- Multi-language execution with compiler/interpreter runners
- MongoDB-backed execution history
- Separation of API, Docker engine, websocket, validation, and persistence layers
- A real Monaco-based developer interface instead of a generic dashboard
- Defensive cleanup logic for containers and temporary workspaces
- Production-style project structure with linting, env config, Docker Compose, and modular services

## Demo Capabilities

- Write code in Monaco Editor
- Run JavaScript, Python, C++, and Java
- Send stdin input, including multiline input
- Stream stdout, stderr, and system messages live
- View execution status, exit code, and runtime
- Kill noisy programs using output limits
- Stop infinite loops with execution timeouts
- Store execution metadata and output preview in MongoDB
- Use keyboard shortcut `Ctrl + Enter` / `Cmd + Enter` to run code

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React, Vite, Monaco Editor, TailwindCSS, Framer Motion |
| Backend | Node.js, Express.js, Socket.IO |
| Database | MongoDB, Mongoose |
| Sandbox | Docker, Dockerode |
| Tooling | ESLint, Prettier, Docker Compose |
| Language | HTML, CSS, JAVASCRIPT |

## Architecture

```text
React + Monaco
    |
    | POST /api/execute
    v
Express Controller
    |
    v
Execution Service
    |
    | create DB record
    | join socket room
    v
Docker Execution Engine
    |
    | create temp workspace
    | create disposable container
    | attach stdout/stderr streams
    | enforce timeout/output/resource limits
    v
Socket.IO Streaming
    |
    v
Terminal UI
```

## Execution Flow

1. User writes code in Monaco Editor.
2. Frontend sends code, language, stdin, and socket id to the backend.
3. Backend validates language, payload size, and input shape.
4. Backend creates an execution record in MongoDB.
5. Backend creates an isolated temporary workspace.
6. Code is written to a temporary source file.
7. Dockerode starts a fresh disposable Docker container.
8. stdout/stderr are streamed live through Socket.IO.
9. Timeout/output limits can kill unsafe or noisy runs.
10. Container and workspace are cleaned up.
11. Execution result is saved to MongoDB.

## Security Model

The backend never executes submitted code directly on the host machine. Every run happens inside a fresh Docker container with strict controls.

Implemented sandbox controls:

- Fresh container per execution
- Automatic container deletion after execution
- Isolated temporary workspace per run
- Docker networking disabled
- No internet access inside runner containers
- Read-only container root filesystem
- No privileged containers
- Dropped Linux capabilities with `CapDrop: ['ALL']`
- `no-new-privileges` security option
- No Docker socket mounted into runner containers
- No host filesystem access beyond the temporary workspace
- Memory limit, default `128MB`
- CPU quota, default `1 CPU`
- PID/process limit to reduce fork bomb risk
- Execution timeout, default `5 seconds`
- Output size limit to stop terminal flooding
- Request validation for language, code size, stdin size, and payload shape
- Cleanup in `finally` blocks even when execution fails

Important security files:

```text
backend/src/docker/executionEngine.js
backend/src/docker/securityPolicy.js
backend/src/docker/workspace.js
backend/src/middlewares/validateExecution.js
```

## Supported Languages

| Language | Image | Behavior |
|---|---|---|
| JavaScript | `node:18-alpine` | Interprets `main.js` |
| Python | `python:3.11-alpine` | Interprets `main.py` |
| C++ | `gcc:13-bookworm` | Compiles then runs `main.cpp` |
| Java | `eclipse-temurin:21-jdk-alpine` | Compiles then runs `Main.java` |

Language runners are intentionally isolated:

```text
backend/src/docker/runners/
  javascriptRunner.js
  pythonRunner.js
  cppRunner.js
  javaRunner.js
```

Adding a new language means adding a new runner template and language catalog entry.

## Frontend Highlights

The frontend is designed to feel like a focused developer tool, not a generic SaaS dashboard.

- Fullscreen editor-first layout
- Monaco Editor with custom dark theme
- Multi-tab scratch files
- Sidebar language switching
- Terminal-style streaming output
- Colored stdout/stderr/system messages
- Runtime and exit code display
- Resizable terminal panel
- Multiline stdin input
- Keyboard shortcut support
- Subtle motion with Framer Motion
- Dark-only professional interface
- Custom scrollbars and compact typography

Frontend structure:

```text
frontend/src/
  components/
    editor/
    layout/
    terminal/
    ui/
  hooks/
  lib/
  data/
  styles/
```

## Backend Highlights

The backend is structured around separation of concerns:

```text
backend/src/
  controllers/     HTTP request handlers
  routes/          REST route definitions
  services/        Business logic
  docker/          Container execution engine
  websocket/       Socket.IO server and rooms
  middlewares/     Validation and error handling
  models/          MongoDB schemas
  config/          Environment, DB, Docker config
  utils/           Logging and shared helpers
  queue/           Reserved for future Redis/BullMQ workers
```

Notable engineering choices:

- Controllers stay thin.
- Docker logic is isolated from routes.
- Execution lifecycle is handled by a dedicated service.
- Websocket delivery is room-based to avoid duplicate events.
- MongoDB stores execution history and output preview.
- Security policy is centralized and easy to review.

## API Reference

### Health

```http
GET /health
```

### Languages

```http
GET /api/languages
```

### Execute Code

```http
POST /api/execute
```

Example:

```json
{
  "language": "python",
  "code": "a = int(input())\nb = int(input())\nprint(a + b)",
  "stdin": "5\n6",
  "socketId": "socket-id-from-client"
}
```

Response:

```json
{
  "executionId": "665...",
  "status": "queued"
}
```

### Execution History

```http
GET /api/executions
```

### Execution By Id

```http
GET /api/execution/:id
```

## Socket.IO Events

Client can join an execution room:

```text
execution:join
```

Server emits:

```text
execution:status
execution:output
execution:complete
```

Example output event:

```json
{
  "executionId": "665...",
  "stream": "stdout",
  "data": "Hello world\n",
  "at": "2026-05-29T14:30:00.000Z"
}
```

## Environment Variables

Root `.env`:

```env
NODE_ENV=development
PORT=4000
CLIENT_ORIGIN=http://localhost:5173
MONGODB_URI=mongodb://localhost:27017/codeforge
DOCKER_SOCKET_PATH=//./pipe/docker_engine
EXECUTION_TIMEOUT_MS=5000
EXECUTION_MEMORY_MB=128
EXECUTION_CPU_QUOTA=100000
EXECUTION_CPU_PERIOD=100000
EXECUTION_PIDS_LIMIT=64
MAX_CODE_SIZE_BYTES=65536
MAX_STDIN_SIZE_BYTES=8192
MAX_OUTPUT_SIZE_BYTES=65536
VITE_API_URL=http://localhost:4000
VITE_SOCKET_URL=http://localhost:4000
```

On Windows, Docker Desktop uses:

```env
DOCKER_SOCKET_PATH=//./pipe/docker_engine
```

On Linux/macOS, the backend defaults to:

```env
DOCKER_SOCKET_PATH=/var/run/docker.sock
```

For deployed frontends, `CLIENT_ORIGIN` can contain multiple comma-separated origins:

```env
CLIENT_ORIGIN=https://your-app.vercel.app,https://your-preview.vercel.app
```

## Getting Started

### Prerequisites

- Node.js 18+
- Docker Desktop
- MongoDB through Docker Compose
- npm

### Install

```bash
npm install
```

### Start MongoDB

```bash
docker compose up -d mongo
```

### Pull Runner Images

```bash
npm run docker:pull
```

### Start Backend

```bash
npm run dev --workspace backend
```

### Start Frontend

```bash
npm run dev --workspace frontend
```

Frontend:

```text
http://localhost:5173
```

Backend:

```text
http://localhost:4000
```

## Useful Commands

```bash
npm run dev
npm run dev:backend
npm run dev:frontend
npm run lint
npm run format
npm run docker:pull
```

## Testing The Sandbox

Normal Python input:

```python
a = int(input())
b = int(input())
print(a + b)
```

stdin:

```text
5
6
```

Infinite loop timeout:

```cpp
int main() {
  while (true) {}
}
```

Output flood protection:

```cpp
#include <iostream>
using namespace std;

int main() {
  while (true) cout << "hello";
}
```

Expected behavior: the backend kills the container after output exceeds the configured limit.

## Production Hardening Roadmap

This is a strong prototype, but public multi-tenant code execution requires additional controls:

- Run execution workers on separate disposable VMs or isolated nodes
- Add authentication and per-user quotas
- Add API rate limiting
- Add Redis/BullMQ for distributed execution queues
- Store full logs in object storage instead of MongoDB
- Add image provenance and vulnerability scanning
- Add seccomp/AppArmor profiles
- Add cgroup namespace hardening
- Add metrics, tracing, and alerting
- Add admin dashboard for failed/killed runs
- Add automated integration tests using mocked Dockerode

## Technical Scope

The project covers:

- Full-stack MERN development
- Secure execution of untrusted code
- Docker container orchestration from Node.js
- Real-time streaming systems with Socket.IO
- Backend architecture and separation of concerns
- MongoDB schema design for execution history
- Resource-limited sandbox design
- Monaco Editor integration
- Developer-focused UI/UX design
- Production-aware engineering tradeoffs

## Limitations

This project is designed as a review-ready prototype. It should not be exposed to arbitrary public traffic without additional isolation, authentication, quotas, and infrastructure-level sandboxing.

The important design principle is already in place: submitted code is never executed directly on the host.
