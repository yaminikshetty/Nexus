# Nexus - AI-Powered Social Debate Platform

Nexus is an enterprise-grade, microservice-based social platform designed for real-time debates, opinion sharing, and AI-driven sentiment analysis. 

The application utilizes a highly scalable polyglot persistence architecture and real-time WebSocket communication to deliver a seamless user experience.

## Architecture & Technology Stack

### Frontend
- **React 18** with **Vite**
- **Zustand** for state management
- **React Router** for dedicated routing flows
- **Tailwind CSS** for premium, responsive UI

### Backend Microservices
- **Gateway Service** (Node.js/Express): API Gateway and reverse proxy routing (`http-proxy-middleware`).
- **Auth Service** (Node.js/Prisma): JWT authentication, session management, and rate-limiting.
- **Debate Service** (Node.js/WS): Real-time WebSocket rooms for live debates with pub/sub architecture.
- **Opinion Service** (Node.js/Prisma): Feed generation, trending topics, and comment management.
- **NLP Service** (Python/FastAPI): Machine Learning sentiment and toxicity analysis for all user posts.

### Database Layer
- **PostgreSQL**: Primary relational data (Users, Opinions, Debates, Comments).
- **Redis**: Fast, in-memory O(1) active session tracking, pub/sub messaging, and feed caching.
- **MongoDB**: Storage for complex NLP analysis results and raw conversation logs.
- **Neo4j**: Graph database for mapping user relationships, connections, and topic clustering.

### DevOps & Monitoring
- **Docker & Docker Compose**: Full containerization of all microservices and databases.
- **Prometheus & Grafana**: System metrics and observability.

## Running Locally

To run the application locally, ensure you have Docker and Docker Compose installed.

1. Clone the repository
2. Navigate into the `nexus` directory
3. Start the entire cluster using Docker Compose:
```bash
docker-compose up -d --build
```
4. Access the application:
   - Frontend: `http://localhost:5173`
   - API Gateway: `http://localhost:3000`
   - Grafana Metrics: `http://localhost:3004` (admin / nexus_admin)

## Recent Updates
- Transitioned to strict dedicated routing (`/login`, `/register`) using React Router.
- Implemented robust password strength requirements with visual meters and generator tooling.
- Configured local development API proxy logic with dynamic path rewriting.
- Tuned authentication rate-limiting algorithms to support rapid local testing.
