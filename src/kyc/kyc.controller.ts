import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, ValidationPipe, ForbiddenException, UseInterceptors, UploadedFiles, UploadedFile } from '@nestjs/common';
import { FileInterceptor, FilesInterceptor, FileFieldsInterceptor } from '@nestjs/platform-express';
import { KycService } from './kyc.service';
import { CreateKycDto } from './dto/create-kyc.dto';
import { UpdateKycDto } from './dto/update-kyc.dto';
import { UpdateKycStatusDto } from './dto/update-kyc-status.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { User } from '../auth/decorators/user.decorator';
import * as multer from 'multer';
import * as path from 'path';
import { diskStorage } from 'multer';

@Controller('kyc')
export class KycController {
  constructor(private readonly kycService: KycService) {}
  @Get('all')
  getAllRequests(@User('role') role: string) {
    return this.kycService.getall();
  }

  @Post()
  @UseGuards(JwtAuthGuard)
  @UseInterceptors(FileFieldsInterceptor([
    { name: 'userImage', maxCount: 1 },
    { name: 'signatureImage', maxCount: 1 },
    { name: 'documentFront', maxCount: 1 },
    { name: 'documentBack', maxCount: 1 },
  ], {
    storage: diskStorage({
      destination: './uploads',
      filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
      },
    }),
  }))
  async create(
    @Body(ValidationPipe) createKycDto: CreateKycDto,
    @User('sub') userId: number,
    @UploadedFiles() files: { 
      userImage?: Express.Multer.File[], 
      signatureImage?: Express.Multer.File[], 
      documentFront?: Express.Multer.File[], 
      documentBack?: Express.Multer.File[] 
    }
  ) {
    const kycData = {
      ...createKycDto,
      userImage: files.userImage?.[0]?.filename,
      signatureImage: files.signatureImage?.[0]?.filename,
      documentFront: files.documentFront?.[0]?.filename,
      documentBack: files.documentBack?.[0]?.filename,
    };

    return this.kycService.create(kycData, Number(userId));
  }

  @Get('my')
  @UseGuards(JwtAuthGuard)
  findMyRequests(@User('sub') userId: number) {
    return this.kycService.findByUserId(Number(userId));
  }

  @Get('admin')
  @UseGuards(JwtAuthGuard)
  async findAll(@User('role') role: string) {
    if (role !== 'ADMIN') {
      throw new ForbiddenException('Admin access required');
    }
    return this.kycService.findAll();
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard)
  findOne(@Param('id') id: string, @User('role') role: string) {
    if (role !== 'ADMIN') {
      throw new ForbiddenException('Admin access required');
    }
    return this.kycService.findOne(+id);
  }

  @Patch(':id/status')
  @UseGuards(JwtAuthGuard)
  async updateStatus(
    @Param('id') id: string,
    @Body(ValidationPipe) dto: UpdateKycStatusDto,
    @User('role') role: string,
  ) {
    if (role !== 'ADMIN') {
      throw new ForbiddenException('Admin access required');
    }
    return this.kycService.updateStatus(+id, dto);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard)
  update(@Param('id') id: string, @Body() updateKycDto: UpdateKycDto, @User('role') role: string) {
    if (role !== 'ADMIN') {
      throw new ForbiddenException('Admin access required');
    }
    return this.kycService.update(+id, updateKycDto);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  remove(@Param('id') id: string, @User('role') role: string) {
    if (role !== 'ADMIN') {
      throw new ForbiddenException('Admin access required');
    }
    return this.kycService.remove(+id);
  }
  
}
