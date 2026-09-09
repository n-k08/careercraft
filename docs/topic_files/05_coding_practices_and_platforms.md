# Topic 5: Coding Practices and Platforms

The project follows clean coding practices to improve readability, maintainability, and scalability. Backend code is organized using controller, service, repository, model, middleware, and shared utility folders. Frontend code is organized by features such as authentication, resume, portfolio, JD intelligence, and analytics.

Important coding practices followed:

1. Separation of concerns between frontend, backend, database, and services.
2. Modular folders for each business feature.
3. Reusable shared HTTP utilities and error handling.
4. Environment variables for database URL, JWT secret, client URL, and API base URL.
5. Password hashing before storing credentials.
6. JWT middleware for protected routes.
7. Repository classes to avoid direct database access from controllers.
8. Strategy classes for scoring and optimization logic.
9. Consistent naming for routes, services, controllers, and repositories.
10. Docker support for reproducible local setup.

The key platforms and tools used are Visual Studio Code, Node.js, npm, MongoDB, Docker Desktop, Browser DevTools, Postman, Git/GitHub, Vercel, and Render.
