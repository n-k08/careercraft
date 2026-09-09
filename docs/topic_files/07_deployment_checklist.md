# Topic 7: Deployment Checklist

The deployment checklist for CareerCraft includes backend dependency installation, frontend dependency installation, MongoDB configuration, environment variable setup, JWT secret configuration, CORS configuration, health endpoint verification, API route testing, frontend build validation, Docker setup, and deployment configuration for Render and Vercel.

Recommended deployment setup:

- Backend: Render Node web service
- Frontend: Vercel static deployment
- Database: MongoDB Atlas

Key commands used during deployment are:

```bash
npm install
npm start
npm run build
docker compose up --build
```

The checklist also includes SPA rewrite configuration for the public portfolio route and verification of the production API base URL.
