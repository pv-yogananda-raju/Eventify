import app from './app';
import { connectDatabase } from './config/db';
import { env } from './config/env';
import { User } from './models/User';
import { seedDatabase } from './scripts/seed';

async function startServer() {
  try {
    await connectDatabase();
    const userCount = await User.countDocuments();
    if (userCount === 0 && env.nodeEnv !== 'production') {
      console.log('[Server] Empty database detected; seeding demo data...');
      await seedDatabase(false);
      console.log('[Server] Demo data seeded.');
    }
    app.listen(env.port, () => {
      console.log(`[Server] Eventify API listening on http://localhost:${env.port}`);
    });
  } catch (error) {
    console.error('[Server] Failed to start:', error);
    process.exit(1);
  }
}

startServer();
