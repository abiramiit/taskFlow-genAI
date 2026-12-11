import env, { validateRequiredEnv } from './config/env.js';
import { connectDB } from './config/db.js';
import app from './app.js';

async function startServer() {
  try {
    validateRequiredEnv();
    await connectDB();

    app.listen(env.port, () => {
      console.log(`TaskFlow AI server running on http://localhost:${env.port}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error.message);
    process.exit(1);
  }
}

startServer();
