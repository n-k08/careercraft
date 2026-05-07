import { createApp } from "./app/create-app.js";
import { connectDatabase } from "./config/database.js";
import { env } from "./config/env.js";

const bootstrap = async () => {
  await connectDatabase(env.mongodbUri);

  const app = createApp();
  const backendUrl = `http://localhost:${env.port}`;
  const apiBaseUrl = `${backendUrl}/api/v1`;
  const healthUrl = `${backendUrl}/health`;

  app.listen(env.port, () => {
    console.log(`Backend running at ${backendUrl}`);
    console.log(`API base URL: ${apiBaseUrl}`);
    console.log(`Health check: ${healthUrl}`);
  });
};

bootstrap().catch((error) => {
  console.error("Failed to start application", error);
  process.exit(1);
});
