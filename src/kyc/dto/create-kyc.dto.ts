import { IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreateKycDto {
  @IsString()
  @IsNotEmpty()
  documentType!: string;

  @IsString()
  @IsNotEmpty()
  documentNumber!: string;

  @IsString()
  @IsOptional()
  userImage?: string;

  @IsString()
  @IsOptional()
  signatureImage?: string;

  @IsString()
  @IsOptional()
  documentFront?: string;

  @IsString()
  @IsOptional()
  documentBack?: string;
}
