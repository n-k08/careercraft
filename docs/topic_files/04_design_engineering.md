# Topic 4: Design Engineering

## High-Level Architecture

CareerCraft follows a modular monolith architecture. The frontend is a React single-page application that communicates with the backend through REST APIs. The backend is divided into modules for authentication, resume management, JD intelligence, portfolio generation, analytics, and notifications.

MongoDB stores users, resumes, resume versions, job analyses, portfolios, and analytics snapshots. The system uses an in-memory event bus for internal events such as optimization and portfolio generation, which makes future integration with Kafka or SQS easier.

## Low-Level Design

The main modules are:

- Auth Module: registration, login, hashing, JWT generation, route protection.
- Resume Module: resume creation, editing, templates, version history.
- JD Intelligence Module: job description parsing, matching, scoring, optimization.
- AI Engine Module: abstraction for text generation and embeddings.
- Portfolio Module: portfolio generation and publishing.
- Analytics Module: score tracking and dashboard data.

## Design Patterns

The project uses the repository pattern, factory pattern, strategy pattern, builder pattern, observer pattern, and dependency injection to improve maintainability and future scalability.
