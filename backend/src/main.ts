import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { join } from 'path';
import { mkdirSync } from 'fs';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  // In dev, accept any localhost origin (Nuxt may land on 3000/3001/3002…).
  // In production, lock to the explicit CORS_ORIGIN allowlist.
  const allowlist = (process.env.CORS_ORIGIN || 'http://localhost:3000').split(',');
  const isDev = process.env.NODE_ENV !== 'production';
  app.enableCors({
    origin: (origin, cb) => {
      if (!origin) return cb(null, true);
      if (allowlist.includes(origin)) return cb(null, true);
      if (isDev && /^http:\/\/localhost:\d+$/.test(origin)) return cb(null, true);
      cb(new Error(`Origin not allowed: ${origin}`), false);
    },
    credentials: true,
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      transformOptions: { enableImplicitConversion: true },
    }),
  );

  // Serve uploaded assets (dev). In production these live in S3/R2.
  const uploadDir = process.env.UPLOAD_DIR || './uploads';
  mkdirSync(uploadDir, { recursive: true });
  app.useStaticAssets(join(process.cwd(), uploadDir), {
    prefix: '/uploads/',
    // Force a download (instead of navigating to the file) so clicking a
    // download link never reloads/jumps the page.
    setHeaders: (res, filePath) => {
      if (filePath.endsWith('.zip')) {
        res.setHeader('Content-Disposition', 'attachment');
      }
    },
  });

  const swaggerConfig = new DocumentBuilder()
    .setTitle('Skills Repository API')
    .setVersion('0.1.0')
    .addBearerAuth()
    .build();
  SwaggerModule.setup('docs', app, SwaggerModule.createDocument(app, swaggerConfig));

  const port = Number(process.env.PORT) || 3001;
  await app.listen(port);
  // eslint-disable-next-line no-console
  console.log(`[api] listening on http://localhost:${port}  (docs at /docs)`);
}
bootstrap();
