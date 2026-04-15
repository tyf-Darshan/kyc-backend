import { IsIn, IsOptional, IsString } from 'class-validator';

export class UpdateKycStatusDto {
  @IsString()
  @IsIn(['APPROVED', 'REJECTED'])
  status!: 'APPROVED' | 'REJECTED';

  @IsString()
  @IsOptional()
  adminNotes?: string;
}
