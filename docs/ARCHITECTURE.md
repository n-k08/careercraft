# Architecture Design

## 1. Product objective

Build a SaaS platform that generates resumes and portfolios, then tailors each resume version to a target job description using semantic matching, keyword analysis, ATS rules, and explainable optimization suggestions.

## 2. High-Level Architecture

### Why modular monolith first

- Core capabilities are tightly coupled in the first product stage: resume authoring, JD intelligence, AI generation, analytics, and export.
- A modular monolith reduces deployment complexity, avoids distributed-transaction overhead, and preserves fast iteration.
- Boundaries are still enforced by modules, contracts, and events so high-churn subsystems can be extracted later.

### Runtime components

1. `frontend` React SPA
   - Resume studio
   - JD optimizer
   - Portfolio builder
   - Analytics dashboard

2. `backend` Express API
   - Auth module
   - Resume module
   - JD Intelligence Engine
   - AI Engine
   - Portfolio module
   - Analytics module
   - Notifications module

3. `mongodb`
   - User, resume, resume version, job analysis, portfolio, analytics snapshot collections

4. `event bus`
   - In-process now
   - Replaceable with Kafka/SNS+SQS/RabbitMQ when async throughput grows

### HLD flow

1. User authenticates via JWT.
2. User creates a base resume from a selected template.
3. User submits a JD as raw text or URL.
4. JD Intelligence Engine parses content, extracts keywords, computes semantic and keyword match scores, and finds missing skills.
5. Resume Optimization Engine applies strategies to generate a JD-specific resume version.
6. Event bus publishes `resume.optimized`.
7. Notifications module informs the user, and Analytics module stores a score snapshot.
8. Portfolio module can build or update a portfolio using the optimized resume.

## 3. Low-Level Design

### Module breakdown

#### Auth

- Responsibility: identity, session issuance, RBAC enforcement
- Key classes:
  - `AuthController`
  - `AuthService`
  - `UserMongoRepository`
  - `TokenService`
  - `PasswordService`

#### Resume

- Responsibility: base resume creation, versioning, template rendering
- Key classes:
  - `ResumeController`
  - `ResumeService`
  - `ResumeMongoRepository`
  - `ResumeTemplateFactory`

#### JD Intelligence

- Responsibility: JD ingestion, parsing, extraction, matching, optimization, ATS compliance
- Key classes:
  - `JdIntelligenceController`
  - `JdIntelligenceService`
  - `JobDescriptionMongoRepository`
  - `KeywordOverlapScoringStrategy`
  - `SemanticSimilarityScoringStrategy`
  - `MissingKeywordInjectionStrategy`
  - `SectionReorderingStrategy`
  - `AtsOptimizationService`

#### AI Engine

- Responsibility: abstraction over embeddings and generation providers
- Key classes:
  - `EmbeddingProvider`
  - `TextGenerationProvider`
  - `HeuristicEmbeddingProvider`
  - `RuleBasedTextGenerationProvider`

#### Portfolio

- Responsibility: portfolio assembly and shareable publishing
- Key classes:
  - `PortfolioController`
  - `PortfolioService`
  - `PortfolioBuilder`
  - `PortfolioMongoRepository`

#### Analytics

- Responsibility: score history, optimization effectiveness, dashboard aggregation
- Key classes:
  - `AnalyticsController`
  - `AnalyticsService`
  - `AnalyticsMongoRepository`

#### Notifications

- Responsibility: observers reacting to domain events
- Key classes:
  - `EmailNotificationObserver`
  - `InAppNotificationObserver`
  - `NotificationService`

## 4. Folder Structure

```text
Resume-and-portfolio-builder/
├─ docs/
│  └─ ARCHITECTURE.md
├─ backend/
│  ├─ src/
│  │  ├─ app/
│  │  ├─ config/
│  │  ├─ database/
│  │  ├─ modules/
│  │  │  ├─ ai-engine/
│  │  │  ├─ analytics/
│  │  │  ├─ auth/
│  │  │  ├─ jd-intelligence/
│  │  │  ├─ notifications/
│  │  │  ├─ portfolio/
│  │  │  └─ resume/
│  │  └─ shared/
│  └─ Dockerfile
├─ frontend/
│  ├─ src/
│  │  ├─ app/
│  │  ├─ components/
│  │  ├─ features/
│  │  ├─ lib/
│  │  └─ pages/
│  └─ Dockerfile
└─ docker-compose.yml
```

## 5. Database Schema

### `users`

```js
{
  _id,
  email,
  passwordHash,
  fullName,
  role, // admin | recruiter | candidate
  profile: {
    headline,
    totalExperienceYears,
    targetRoles: [String],
    skills: [String]
  },
  createdAt,
  updatedAt
}
```

Indexes:

- `{ email: 1 }` unique
- `{ role: 1, createdAt: -1 }`

### `resumes`

```js
{
  _id,
  userId,
  title,
  templateKey,
  profileSnapshot,
  canonicalSections: [
    { key, title, content, order }
  ],
  activeVersionId,
  tags: [String],
  createdAt,
  updatedAt
}
```

Indexes:

- `{ userId: 1, updatedAt: -1 }`
- `{ userId: 1, templateKey: 1 }`

### `resume_versions`

```js
{
  _id,
  resumeId,
  userId,
  versionLabel,
  source: "base" | "jd_optimized",
  jobDescriptionId,
  renderedSections,
  atsScore,
  matchScore,
  missingSkills: [String],
  suggestions: [String],
  createdAt
}
```

Indexes:

- `{ resumeId: 1, createdAt: -1 }`
- `{ userId: 1, jobDescriptionId: 1 }`
- `{ matchScore: -1 }`

### `job_analyses`

```js
{
  _id,
  userId,
  sourceType: "text" | "url",
  sourceUrl,
  rawText,
  normalizedText,
  targetRole,
  extracted: {
    requiredSkills: [String],
    tools: [String],
    experienceRequirements: [String],
    actionVerbs: [String],
    responsibilities: [String]
  },
  scoring: {
    semanticScore,
    keywordOverlapScore,
    atsScore,
    overallMatchScore
  },
  missingSkills: [String],
  createdAt
}
```

Indexes:

- `{ userId: 1, createdAt: -1 }`
- `{ "extracted.requiredSkills": 1 }`
- `{ targetRole: 1, createdAt: -1 }`

### `portfolios`

```js
{
  _id,
  userId,
  resumeVersionId,
  slug,
  theme,
  hero,
  projects,
  experiences,
  socialLinks,
  publishedAt,
  createdAt,
  updatedAt
}
```

Indexes:

- `{ userId: 1, updatedAt: -1 }`
- `{ slug: 1 }` unique

### `analytics_snapshots`

```js
{
  _id,
  userId,
  resumeId,
  resumeVersionId,
  jobDescriptionId,
  matchScore,
  atsScore,
  missingSkillCount,
  optimizationDelta,
  createdAt
}
```

Indexes:

- `{ userId: 1, createdAt: -1 }`
- `{ resumeId: 1, createdAt: -1 }`

## 6. API Design

Base path: `/api/v1`

### Auth

- `POST /auth/register`
- `POST /auth/login`
- `GET /auth/me`

### Resume

- `POST /resumes`
- `GET /resumes`
- `GET /resumes/:resumeId`
- `GET /resumes/:resumeId/versions`

### JD Intelligence

- `POST /jd/analyze`
  - Body:
    ```json
    {
      "text": "job description text",
      "url": null,
      "resumeId": "optional for direct scoring"
    }
    ```
- `POST /jd/optimize`
  - Body:
    ```json
    {
      "resumeId": "resume id",
      "text": "job description text",
      "url": null,
      "versionLabel": "Senior Backend - FinTech"
    }
    ```
- `GET /jd/:analysisId`

### Portfolio

- `POST /portfolios`
- `GET /portfolios/:slug`
- `POST /portfolios/:portfolioId/publish`

### Analytics

- `GET /analytics/dashboard`
- `GET /analytics/resumes/:resumeId/trends`

## 7. Design Pattern Implementation

### Factory Pattern

- File: `backend/src/modules/resume/factories/resume-template.factory.js`
- Use case: choose render strategy for `classic`, `modern`, or `executive` resume templates.

### Strategy Pattern

- Files:
  - `backend/src/modules/jd-intelligence/strategies/scoring-strategies.js`
  - `backend/src/modules/jd-intelligence/strategies/optimization-strategies.js`
- Use case:
  - scoring: semantic similarity and keyword overlap
  - optimization: inject missing keywords, reorder sections, strengthen achievements

### Builder Pattern

- File: `backend/src/modules/portfolio/builders/portfolio.builder.js`
- Use case: stepwise construction of a portfolio page from profile, experience, projects, and social links.

### Observer Pattern

- Files:
  - `backend/src/modules/notifications/observers/notification.observers.js`
  - `backend/src/shared/events/in-memory-event-bus.js`
- Use case: when `resume.optimized` or `portfolio.generated` fire, observers send email/in-app notifications and persist analytics snapshots.

### Repository Pattern

- Files:
  - `backend/src/shared/repositories/abstract.repository.js`
  - module repositories under `backend/src/modules/*/repositories`
- Use case: business services depend on repository contracts, not Mongoose directly.

## 8. SOLID Mapping

### S: Single Responsibility Principle

- `AuthController` handles HTTP concerns only.
- `AuthService` handles authentication business rules only.
- `UserMongoRepository` handles persistence only.
- `AtsOptimizationService` handles ATS rules only.

### O: Open/Closed Principle

- New resume templates only require adding a template class and mapping it in `ResumeTemplateFactory`.
- New scoring logic is added via strategy classes without changing `JdIntelligenceService`.

### L: Liskov Substitution Principle

- `KeywordOverlapScoringStrategy` and `SemanticSimilarityScoringStrategy` are interchangeable inside the scorer pipeline.
- Different portfolio builders can extend the base builder contract while remaining substitutable.

### I: Interface Segregation Principle

- AI integration is split into `EmbeddingProvider` and `TextGenerationProvider`; a service needing embeddings does not depend on text generation.

### D: Dependency Inversion Principle

- `AuthService` depends on repository and token/password abstractions.
- `JdIntelligenceService` depends on scoring strategies, optimization strategies, repositories, and AI provider contracts.
- Concrete Mongoose repositories and local heuristic AI providers are wired only in the composition root.

## 9. JD Processing Pipeline

1. Receive JD input as text or URL.
2. `JobDescriptionSourceService` resolves raw content.
3. Normalize content:
   - lowercase
   - remove HTML
   - collapse whitespace
   - preserve nouns, numbers, and tool names
4. Extract signals:
   - required skills
   - tools and technologies
   - experience requirements
   - action verbs
   - responsibility phrases
5. Load target resume and latest active version.
6. Generate embeddings for resume text and JD text.
7. Calculate:
   - semantic similarity score
   - keyword overlap score
   - ATS score
8. Detect missing skills and weak sections.
9. Apply optimization strategies in order:
   - missing keyword injection
   - section reordering
   - achievement strengthening
10. Run ATS formatter/rules engine.
11. Persist analysis + new resume version.
12. Publish events for notifications and analytics.

## 10. Resume Optimization Logic

### Inputs

- canonical resume data
- latest resume version
- JD analysis result
- template metadata

### Optimization rules

1. Preserve truthfulness
   - never fabricate companies, dates, or achievements
   - only rephrase existing evidence or surface already-known skills

2. Inject missing keywords naturally
   - prioritize skills already present in profile or project metadata
   - insert into summary, skills, and experience bullets with semantic fit checks

3. Reorder sections based on role
   - senior engineering role: summary -> core skills -> experience -> projects -> education
   - early-career role: summary -> projects -> experience -> education -> certifications

4. Strengthen impact statements
   - convert weak bullets into action + scope + result patterns
   - example structure: `Built X using Y, reducing Z by N%`

5. ATS compliance
   - standard headings
   - no text-in-image dependencies
   - avoid tables in ATS export mode
   - keyword density cap to prevent stuffing

### Output

- `overallMatchScore`
- `atsScore`
- `missingSkills`
- `suggestions`
- `tailoredResumeVersion`

## 11. Event-Driven Flow

### Events

- `resume.created`
- `resume.optimized`
- `portfolio.generated`
- `portfolio.published`

### Subscribers

- `EmailNotificationObserver`
- `InAppNotificationObserver`
- `AnalyticsSnapshotObserver`

### Why events here

- Resume optimization should not synchronously block on notifications and analytics persistence.
- As load grows, the event bus can be replaced with Kafka/SQS while preserving service contracts.

## 12. Deployment Strategy

### Containers

- `backend`: Express API container
- `frontend`: Vite/React static container or CDN deployment
- `mongo`: managed MongoDB in production

### CI/CD

1. Lint and unit test on pull request
2. Build frontend and backend artifacts
3. Run security checks for dependency and secret scanning
4. Deploy backend to ECS/Render/Fly.io/Kubernetes
5. Deploy frontend to Vercel/Netlify/S3+CloudFront
6. Run smoke checks after deploy

### Recommended production topology

- Frontend: Vercel or CloudFront
- Backend API: AWS ECS Fargate
- Background async workers: separate worker process from same image
- MongoDB: Atlas
- Cache + queue bridge: Redis
- Object storage for generated PDFs: S3
- Observability: OpenTelemetry + Grafana/Datadog

## 13. Trade-offs

- In-process event bus is simpler and fast, but not durable. Use it until async job volume or retry guarantees justify Kafka/SQS.
- Heuristic embedding provider keeps local development light, but production should switch to a real embedding model service for semantic accuracy.
- Separate `resume_versions` collection costs extra joins but makes version history, analytics, and rollback cleaner than embedding all versions inside a single document.

## 14. Step-by-step implementation roadmap

1. Finalize auth and tenant model.
2. Implement resume CRUD and template rendering.
3. Ship JD ingestion + analysis pipeline with heuristic providers.
4. Add optimization strategies and resume versioning.
5. Add portfolio generation and publishing.
6. Add PDF export and signed share links.
7. Add analytics snapshots and trend charts.
8. Replace heuristic AI providers with production-grade embedding and LLM adapters.
9. Externalize event bus and add worker process.
10. Add billing, quota management, and audit logs.

## 15. Interview-grade resume bullets

- Architected a modular monolith SaaS platform for AI-driven resume tailoring, applying SOLID, Clean Architecture, Repository, Factory, Strategy, Builder, and Observer patterns to keep the system microservices-ready from day one.
- Designed and implemented a Job Description Intelligence Engine that combines keyword extraction, semantic similarity scoring, ATS compliance checks, and strategy-based content optimization to generate JD-specific resume versions with explainable match scores.
- Built an event-driven backend workflow for resume optimization, notification fan-out, portfolio publishing, and analytics snapshotting, reducing synchronous request load and enabling clean future migration to queue-based workers.
