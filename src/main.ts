import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.setGlobalPrefix('/api/v1');

  const config = new DocumentBuilder()
    .setTitle(`Documentation mini - API de gestion de transferts`)
    .setDescription(
      `Cette documentation permet d'avoir une vue sur le fonctionnement de cette mini-API de gestion de transfert`,
    )
    .setVersion(`1.0`)
    .build();

  const documentFactory = () => SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('/api/docs', app, documentFactory);
  await app.listen(process.env.PORT ?? 3000);
}
void bootstrap();
