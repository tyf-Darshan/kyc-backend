import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { DatabaseService } from './database/database.service';
import { DatabaseModule } from './database/database.module';
import { AuthModule } from './auth/auth.module';
import { KycModule } from './kyc/kyc.module';

@Module({
  imports: [ConfigModule.forRoot(), DatabaseModule, AuthModule, KycModule],
  controllers: [AppController],
  providers: [AppService, DatabaseService],
})
export class AppModule {}
