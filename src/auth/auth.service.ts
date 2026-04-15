import { Injectable, BadRequestException, UnauthorizedException, ForbiddenException } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { EmailService } from './mailer.service';
import { RegisterDto } from './dto/registerdto';
import { LoginDto } from './dto/logindto';
import * as bcrypt from 'bcrypt';
import { sign } from 'jsonwebtoken';
@Injectable()
export class AuthService {
  constructor(private db: DatabaseService, private emailService: EmailService) {}

  // --- REGISTER ---
  async register(dto: RegisterDto) {
    // 1. Check if user already exists
    const existingUser = await this.db.user.findUnique({
      where: { email: dto.email },
    });

    if (existingUser) {
      throw new BadRequestException('Email already in use');
    }

    // 2. Hash the password before saving
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(dto.password, salt);

    // 4. Save to Database
    const user = await this.db.user.create({
      data: {
        name: dto.name,
        email: dto.email,
        password: hashedPassword, // Hashed!
        isEmailVerified: false,
      },
    });

    return {
      message: 'Registration successful. You can now login and verify email later from the dashboard.',
      email: user.email,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        isEmailVerified: false,
      },
    };
  }

  // --- SEND OTP (For Re-sending OTP) ---
  async sendOtp(email: string) {
    // 1. Check if user exists
    const user = await this.db.user.findUnique({
      where: { email },
    });

    if (!user) {
      throw new BadRequestException('User not found');
    }

    // 2. Generate a new OTP & Expiry (10 mins)
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const otpExpires = new Date(Date.now() + 10 * 60 * 1000);

    // 3. Update user with new OTP
    await this.db.user.update({
      where: { email },
      data: {
        otp: otp,
        otpExpires: otpExpires,
      },
    });

    // 4. Send OTP via email
    await this.emailService.sendOtpEmail(email, otp);

    return { 
      message: 'OTP sent successfully. Please check your email.',
      email: email
    };
  }

  async verifyOtp(email: string, submittedOtp: string) {
    const user = await this.db.user.findUnique({ where: { email } });

    if (!user || user.otp !== submittedOtp || (!user.otpExpires || user.otpExpires < new Date())) {
      throw new BadRequestException('Invalid or expired OTP');
    }

    // 4. Mark as verified and clear OTP fields
    await this.db.user.update({
      where: { email },
      data: {
        isEmailVerified: true,
        otp: null,
        otpExpires: null,
      },
    });

    return { message: 'Email verified successfully!' };
  }

  async forgotPassword(email: string) {
    const user = await this.db.user.findUnique({ where: { email } });

    if (!user) {
      throw new BadRequestException('User not found');
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const otpExpires = new Date(Date.now() + 10 * 60 * 1000);

    await this.db.user.update({
      where: { email },
      data: {
        otp,
        otpExpires,
      },
    });

    await this.emailService.sendOtpEmail(email, otp);

    return {
      message: 'Password reset OTP sent. Please check your email.',
      email,
    };
  }

  async resetPassword(email: string, submittedOtp: string, newPassword: string) {
    const user = await this.db.user.findUnique({ where: { email } });

    if (!user || user.otp !== submittedOtp || (!user.otpExpires || user.otpExpires < new Date())) {
      throw new BadRequestException('Invalid or expired OTP');
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(newPassword, salt);

    await this.db.user.update({
      where: { email },
      data: {
        password: hashedPassword,
        otp: null,
        otpExpires: null,
      },
    });

    return { message: 'Password reset successfully. You can now login with your new password.' };
  }
  // --- LOGIN ---
  async login(dto: LoginDto) {
    // 1. Find the user
    const user = await this.db.user.findUnique({
      where: { email: dto.email },
    });

    // 2. Guard: User exists?
    if (!user) {
      throw new UnauthorizedException('Invalid email or password');
    }

    // 3. Guard: Password matches?
    const isMatch = await bcrypt.compare(dto.password, user.password);
    if (!isMatch) {
      throw new UnauthorizedException('Invalid email or password');
    }

    // 4. Return user with email verification status
    const token = this.generateJwtToken(user);

    return {
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        isEmailVerified: user.isEmailVerified,
        role: user.role,
      },
    };
  }

  async getCurrentUser(email: string) {
    if (!email) {
      throw new BadRequestException('Email is required');
    }

    const user = await this.db.user.findUnique({
      where: { email },
    });

    if (!user) {
      throw new BadRequestException('User not found');
    }

    return {
      id: user.id,
      name: user.name,
      email: user.email,
      isEmailVerified: user.isEmailVerified,
      role: user.role,
    };
  }

  private generateJwtToken(user: any) {
    const payload = {
      sub: user.id,
      email: user.email,
      role: user.role,
    };
    const secret = process.env.JWT_SECRET || 'supersecretjwtkey';
    return sign(payload, secret, { expiresIn: '4h' });
  }
  async deleteAllUsers() {
    await this.db.user.deleteMany({
      where: { role: 'USER' }, });
    }
  async getAllUsers() {
    return this.db.user.findMany({
      select: { id: true, name: true, email: true, isEmailVerified: true, role: true },
    });
  }
  async createAdmin(email: string, name: string, password: string) {
    // Check if admin already exists
    const existingAdmin = await this.db.user.findFirst({
      where: { role: 'ADMIN' },
    });

    if (existingAdmin) {
      throw new BadRequestException('Admin user already exists');
    }

    // Hash the password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create admin user
    const admin = await this.db.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        role: 'ADMIN',
        isEmailVerified: true, // Admin doesn't need email verification
      },
    });

    return {
      message: 'Admin user created successfully',
      admin: {
        id: admin.id,
        name: admin.name,
        email: admin.email,
        role: admin.role,
      },
    };
  }

  async promoteToAdmin(currentUserEmail: string, targetEmail: string) {
    // Only allow admins to promote users
    const currentUser = await this.db.user.findUnique({
      where: { email: currentUserEmail },
    });

    if (!currentUser || currentUser.role !== 'ADMIN') {
      throw new ForbiddenException('Only admins can promote users');
    }

    // Find the target user
    const targetUser = await this.db.user.findUnique({
      where: { email: targetEmail },
    });

    if (!targetUser) {
      throw new BadRequestException('User not found');
    }

    if (targetUser.role === 'ADMIN') {
      throw new BadRequestException('User is already an admin');
    }

    // Promote the user
    const updatedUser = await this.db.user.update({
      where: { email: targetEmail },
      data: { role: 'ADMIN' },
    });

    return {
      message: 'User promoted to admin successfully',
      user: {
        id: updatedUser.id,
        name: updatedUser.name,
        email: updatedUser.email,
        role: updatedUser.role,
      },
    };
  }
}
