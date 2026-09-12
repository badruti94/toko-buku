import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { ConfigService } from '@nestjs/config';
import {
  WINSTON_MODULE_NEST_PROVIDER,
  WINSTON_MODULE_PROVIDER,
} from 'nest-winston';
import { Logger } from 'winston';
import { HttExceptionfilter } from './Commons/filters/http-exception.filter';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.enableCors();

  app.useLogger(app.get(WINSTON_MODULE_NEST_PROVIDER));

  const logger: Logger = app.get(WINSTON_MODULE_PROVIDER);
  app.useGlobalFilters(new HttExceptionfilter(logger));

  const config = new DocumentBuilder()
    .setTitle('Nest Clean Architecture')
    .setDescription('Dokumentasi REST API menggunakan NestJS dan OpenAPI')
    .setVersion('1.0.0')
    .addServer('http://localhost:3000', 'Local Development Server')
    .addServer('https://staging-api.nest-arch.com', 'Staging Test Server')
    .addServer('https://api.nest-arch.com', 'Production Server')
    .addTag('Auth', 'Endpoin untuk registrasi dan autentikasi')
    .addTag('Category', 'Endpoint terkait kategori')
    .addTag('Author', 'Endpoint terkait author')
    .addTag('Book', 'Endpoint terkait buku')
    .addTag('Wishlist', 'Endpoint terkait wishlist')
    .addTag('Order', 'Endpoint terkait order')
    .addTag('File', 'Endpoint terkait file')
    .addTag('System', 'Endpoint terkait system')
    .addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        name: 'JWT',
        description: 'Masukkan JWT Token di sini',
        in: 'header',
      },
      'JWT-auth',
    )
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api-docs', app, document);

  const configService = app.get(ConfigService);
  const port = configService.get<number>('PORT', 3000);
  await app.listen(port);
}
bootstrap();
