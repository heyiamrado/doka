import { toNodeHandler } from 'better-auth/node';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';

import { auth } from './auth.js';
import { env } from './env.js';
import { errors, missing } from './middleware/errors.js';
import { limits, signInLimits } from './middleware/limits.js';
import { logger } from './middleware/logger.js';
import { healthRoutes } from './routes/health.js';
import { inviteRoutes } from './routes/invites.js';
import { meRoutes } from './routes/me.js';
import { destinationRoutes } from './routes/destinations.js';
import { placeRoutes } from './routes/places.js';
import { tripRoutes } from './routes/trips.js';
import { usernameRoutes } from './routes/usernames.js';

export const app = express();

app.disable('x-powered-by');
app.set('trust proxy', 1);
app.use(logger);
app.use(helmet());
app.use(cors({ origin: env.CORS_ORIGINS, credentials: true }));
app.use('/health', healthRoutes);
app.use('/api', limits);
app.post(['/api/auth/sign-in/{*path}', '/api/auth/sign-up/{*path}'], signInLimits);
app.all('/api/auth/{*path}', toNodeHandler(auth));
app.use(express.json({ limit: '100kb' }));
app.use('/api/v1/me', meRoutes);
app.use('/api/v1/usernames', usernameRoutes);
app.use('/api/v1/trips', tripRoutes);
app.use('/api/v1/invites', inviteRoutes);
app.use('/api/v1/places', placeRoutes);
app.use('/api/v1/destinations', destinationRoutes);
app.use(missing);
app.use(errors);
