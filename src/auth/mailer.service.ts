import { Injectable } from '@nestjs/common';
import { MailerService } from '@nestjs-modules/mailer';

@Injectable()
export class EmailService {
  constructor(private readonly mailerService: MailerService) {}

  async sendOtpEmail(email: string, otp: string) {
    try{
    await this.mailerService.sendMail({
      to: email,
      subject: 'Your E-KYC Verification Code',
      text: `Your OTP is: ${otp}. It expires in 10 minutes.`,
      html: `<b>Your OTP is: ${otp}</b><p>It expires in 10 minutes.</p>`,
    });
  } catch (error) {
    console.error('Error sending OTP email:', error);
    throw new Error('Failed to send OTP email');
  }
  }
}