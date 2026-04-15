import { Controller, Get, Post, Body, Query, Delete, ValidationPipe, UseGuards } from '@nestjs/common';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/registerdto';
import { LoginDto } from './dto/logindto';
import { SendOtpDto } from './dto/send-otp.dto';
import { VerifyOtpDto } from './dto/verify-otp.dto';
import { ForgotPasswordDto } from './dto/forgot-password.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { User } from './decorators/user.decorator';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  register(@Body(ValidationPipe) dto: RegisterDto) {
    return this.authService.register(dto);
  }

  @Post('send-otp')
  sendOtp(@Body(ValidationPipe) dto: SendOtpDto) {
    return this.authService.sendOtp(dto.email);
  }

  @Post('verify-otp')
  verifyOtp(@Body(ValidationPipe) dto: VerifyOtpDto) {
    return this.authService.verifyOtp(dto.email, dto.otp);
  }

  @Post('forgot-password')
  forgotPassword(@Body(ValidationPipe) dto: ForgotPasswordDto) {
    return this.authService.forgotPassword(dto.email);
  }

  @Post('reset-password')
  resetPassword(@Body(ValidationPipe) dto: ResetPasswordDto) {
    return this.authService.resetPassword(dto.email, dto.otp, dto.password);
  }

  @Post('login')
  login(@Body(ValidationPipe) dto: LoginDto) {
    return this.authService.login(dto);
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  getCurrentUser(@User('email') email: string) {
    return this.authService.getCurrentUser(email);
  }

  @Post('get-all')
  getAllUsers() {
    return this.authService.getAllUsers();
  }

  @Post('create-admin')
  createAdmin(@Body() body: { email: string; name: string; password: string }) {
    return this.authService.createAdmin(body.email, body.name, body.password);
  }

  @Post('promote-admin')
  @UseGuards(JwtAuthGuard)
  promoteToAdmin(@User('email') email: string, @Body('targetEmail') targetEmail: string) {
    return this.authService.promoteToAdmin(email, targetEmail);
  }

  @Delete('delete-all')
  deleteAllUsers() {
    return this.authService.deleteAllUsers();
  }
}
