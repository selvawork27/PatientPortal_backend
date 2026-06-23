import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEmail, IsOptional, IsString, Matches } from 'class-validator';

export class RequestOtpDto {
  @ApiProperty()
  @IsString()
  mobile: string;

  @ApiPropertyOptional({ description: 'Deprecated fallback. Tenant is normally resolved from SmartHMS.' })
  @IsOptional()
  @IsString()
  tenant_id?: string;

  @ApiProperty()
  @IsString()
  dob: string;
}

export class VerifyOtpDto extends RequestOtpDto {
  @ApiProperty({ description: 'Firebase ID token returned after phone OTP verification.' })
  @IsString()
  firebase_id_token: string;
}

export class LoginDto {
  @ApiProperty()
  @IsEmail()
  email: string;

  @ApiProperty()
  @IsString()
  password: string;

  @ApiProperty()
  @IsString()
  tenant_id: string;
}

export class RefreshTokenDto {
  @ApiProperty()
  @IsString()
  refresh_token: string;
}

export class LogoutDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  session_id?: string;
}

export class LinkAbhaDto {
  @ApiProperty()
  @Matches(/^\d{14}$/)
  abha_id: string;
}
