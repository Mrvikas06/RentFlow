import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  async onModuleInit() {
    try {
      await this.$connect();
      console.log('✅ PostgreSQL connected via Prisma');
    } catch (err) {
      console.warn('⚠️ PostgreSQL connection failed on startup. Using mock/pending mode until credentials are provided:', err.message);
    }
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }
}

