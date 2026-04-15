import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { Pool } from 'pg';
import 'dotenv/config';


@Injectable()
export class DatabaseService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  constructor() {
    const pool = new Pool({ 
      connectionString: process.env.DATABASE_URL,
      // Neon Pooler requires SSL
      ssl: {
        rejectUnauthorized: false, // Standard for development with Neon
      },
      max: 10, // Limit connections to prevent "Too many connections" error on Neon
    });

    const adapter = new PrismaPg(pool);
    super({ adapter });
  }

  async onModuleInit() {
    try {
      console.log("Trying to connect to the database...");
      await this.$connect();
      console.log('✅ Database connection established successfully.');
    } catch (error) {
      console.error('❌ Failed to connect to the database.', error);
      throw error;
    }
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }
}