import { Global, Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';

/**
 * Connects to MongoDB.
 *
 * If MONGODB_URI is set, connects to that real instance (e.g. Atlas).
 * If it is empty, spins up an in-memory MongoDB (mongodb-memory-server) so the
 * API runs with zero local setup. In-memory data is ephemeral — for anything
 * you want to keep, set MONGODB_URI.
 */
@Global()
@Module({
  imports: [
    MongooseModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: async (config: ConfigService) => {
        const uri = config.get<string>('MONGODB_URI');
        if (uri && uri.trim().length > 0) {
          return { uri };
        }

        // Lazy-load so the in-memory server is only required in dev.
        const { MongoMemoryServer } = await import('mongodb-memory-server');
        const mem = await MongoMemoryServer.create();
        const memUri = mem.getUri();
        // eslint-disable-next-line no-console
        console.warn(
          `[database] No MONGODB_URI set — using in-memory MongoDB at ${memUri}\n` +
            '           Data will NOT persist across restarts. Set MONGODB_URI for persistence.',
        );
        return { uri: memUri };
      },
    }),
  ],
})
export class DatabaseModule {}
