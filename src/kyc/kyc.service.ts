import { BadRequestException, ForbiddenException, Injectable } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { CreateKycDto } from './dto/create-kyc.dto';
import { UpdateKycDto } from './dto/update-kyc.dto';
import { UpdateKycStatusDto } from './dto/update-kyc-status.dto';

@Injectable()
export class KycService {
  constructor(private db: DatabaseService) {}

  private normalizeFilePath(filePath?: string | null) {
    if (!filePath) {
      return filePath;
    }
    const segments = filePath.split(/[/\\]/);
    return segments[segments.length - 1];
  }

  async create(createKycDto: any, userId: number) {
    const user = await this.db.user.findUnique({ where: { id: userId } });

    if (!user) {
      throw new BadRequestException('User not found');
    }

    if (!user.isEmailVerified) {
      throw new ForbiddenException('Please verify your email before submitting KYC.');
    }

    // Check the latest KYC application status
    const latestKyc = await this.db.kyc.findFirst({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });

    if (latestKyc) {
      if (latestKyc.status === 'PENDING') {
        throw new BadRequestException('You already have a pending KYC request.');
      } else if (latestKyc.status === 'APPROVED') {
        throw new BadRequestException('Your KYC has already been approved.');
      } else if (latestKyc.status !== 'REJECTED') {
        throw new BadRequestException('Invalid KYC status for re-application.');
      }
      // Only allow re-application if the latest status is REJECTED
    }
    // If no KYC record exists, allow first-time application

    return this.db.kyc.create({
      data: {
        userId,
        documentType: createKycDto.documentType,
        documentNumber: createKycDto.documentNumber,
        userImage: createKycDto.userImage,
        signatureImage: createKycDto.signatureImage,
        documentFront: createKycDto.documentFront,
        documentBack: createKycDto.documentBack,
        status: 'PENDING',
      },
    });
  }

  async findAll() {
    const requests = await this.db.kyc.findMany({
      orderBy: { createdAt: 'desc' },
      include: { user: { select: { id: true, name: true, email: true } } },
    });

    return requests.map((request) => ({
      ...request,
      userImage: this.normalizeFilePath(request.userImage),
      signatureImage: this.normalizeFilePath(request.signatureImage),
      documentFront: this.normalizeFilePath(request.documentFront),
      documentBack: this.normalizeFilePath(request.documentBack),
    }));
  }

  async findByUserId(userId: number) {
    const requests = await this.db.kyc.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });

    return requests.map((request) => ({
      ...request,
      userImage: this.normalizeFilePath(request.userImage),
      signatureImage: this.normalizeFilePath(request.signatureImage),
      documentFront: this.normalizeFilePath(request.documentFront),
      documentBack: this.normalizeFilePath(request.documentBack),
    }));
  }

  async findOne(id: number) {
    const request = await this.db.kyc.findUnique({
      where: { id },
      include: { user: { select: { id: true, name: true, email: true } } },
    });

    if (!request) {
      return null;
    }

    return {
      ...request,
      userImage: this.normalizeFilePath(request.userImage),
      signatureImage: this.normalizeFilePath(request.signatureImage),
      documentFront: this.normalizeFilePath(request.documentFront),
      documentBack: this.normalizeFilePath(request.documentBack),
    };
  }

  async updateStatus(id: number, dto: UpdateKycStatusDto) {
    const existing = await this.db.kyc.findUnique({ where: { id } });

    if (!existing) {
      throw new BadRequestException('KYC request not found');
    }

    return this.db.kyc.update({
      where: { id },
      data: {
        status: dto.status,
        adminNotes: dto.adminNotes,
        verifiedAt: dto.status === 'APPROVED' ? new Date() : null,
      },
    });
  }

  async update(id: number, updateKycDto: UpdateKycDto) {
    return this.db.kyc.update({
      where: { id },
      data: updateKycDto,
    });
  }
  async getall() {
    return this.db.kyc.findMany();
  }
  async remove(id: number) {
    return this.db.kyc.delete({ where: { id } });
  }
}
