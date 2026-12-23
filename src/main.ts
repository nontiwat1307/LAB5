import 'reflect-metadata';
import { VersioningType } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { z } from 'zod';
import { AppModule } from './app.module.js';

async function bootstrap() {
  z.config(z.locales.th()); // ข้อความข้อผิดพลาดมาตรฐานของ Zod เป็นภาษาไทย
  const app = await NestFactory.create(AppModule);
  app.enableVersioning({ type: VersioningType.URI }); // ทุกเส้นทางอยู่ภายใต้ /v1
  app.enableShutdownHooks(); // เรียก onModuleDestroy (ปิดการเชื่อมต่อฐานข้อมูล) เมื่อได้รับสัญญาณหยุดโปรเซส
  await app.listen(3000);
}
bootstrap();
