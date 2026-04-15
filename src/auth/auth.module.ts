// src/auth/auth.module.ts
import { Module } from '@nestjs/common';
import { MailerModule } from '@nestjs-modules/mailer';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { EmailService } from './mailer.service';

@Module({
  imports: [
    ConfigModule,
    MailerModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: async (config: ConfigService) => ({
        transport: {
          host: config.get('MAIL_HOST', 'smtp.gmail.com'),
          port: parseInt(config.get<string>('MAIL_PORT', '465')),
          secure: config.get('MAIL_SECURE') === 'true',
          auth: {
            user: config.get('MAIL_USER', 'darshanchouthai@gmail.com'),
            pass: config.get('MAIL_PASSWORD', 'oatlwtewekeprddn'),
          },
          debug: true, // Enable SMTP debug logging
        },
        defaults: {
          from: config.get('MAIL_FROM', 'noreply@ekyc.com'),
        },
      }),
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService, EmailService],
})
export class AuthModule {}