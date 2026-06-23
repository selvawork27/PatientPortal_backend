import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsArray, IsBoolean, IsDateString, IsNumber, IsObject, IsOptional, IsString, Min } from 'class-validator';

export class PaginationQueryDto {
  @ApiPropertyOptional({ default: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  page = 1;

  @ApiPropertyOptional({ default: 10 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  limit = 10;
}

export class DateRangeQueryDto extends PaginationQueryDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  date_from?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  date_to?: string;
}

export class JsonObjectDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsObject()
  metadata?: Record<string, unknown>;
}

export class UpdatePrefsDto {
  @ApiProperty()
  @IsObject()
  prefs: Record<string, unknown>;
}

export class MessageDto {
  @ApiProperty()
  @IsString()
  message: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsArray()
  attachments?: unknown[];
}

export class CreateThreadDto extends MessageDto {
  @ApiProperty()
  @IsString()
  subject: string;
}

export class MoneyDto {
  @ApiProperty()
  @IsString()
  invoice_id: string;

  @ApiProperty()
  @Type(() => Number)
  @IsNumber()
  amount: number;

  @ApiProperty()
  @IsString()
  currency: string;

  @ApiProperty()
  @IsString()
  gateway: string;
}

export class WebhookDto {
  @ApiProperty()
  @IsString()
  payment_id: string;

  @ApiProperty()
  @IsString()
  status: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  gateway_ref?: string;
}

export class VitalDto {
  @ApiProperty()
  @IsString()
  type: string;

  @ApiProperty()
  @Type(() => Number)
  @IsNumber()
  value: number;

  @ApiProperty()
  @IsString()
  unit: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  measurement_method?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  notes?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  timestamp?: string;
}

export class ReminderDto {
  @ApiProperty()
  @IsString()
  medication_name: string;

  @ApiProperty()
  @IsString()
  dose: string;

  @ApiProperty()
  @IsString()
  frequency: string;

  @ApiProperty()
  @IsArray()
  times: string[];

  @ApiProperty()
  @IsDateString()
  start_date: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  end_date?: string;
}

export class ConsentSignDto {
  @ApiProperty()
  @IsString()
  consent_type: string;

  @ApiProperty()
  @IsString()
  version: string;

  @ApiProperty()
  @IsString()
  typed_name: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  otp?: string;
}

export class LinkDependentDto {
  @ApiProperty()
  @IsString()
  mrn: string;

  @ApiProperty()
  @IsDateString()
  dob: string;

  @ApiProperty()
  @IsString()
  relationship: string;
}

export class PermissionsDto {
  @ApiProperty()
  @IsObject()
  permissions: Record<string, unknown>;
}

export class SwitchDependentDto {
  @ApiProperty()
  @IsString()
  patient_id: string;
}

export class AppointmentSlotQueryDto {
  @ApiProperty()
  @IsString()
  doctor_id: string;

  @ApiProperty()
  @IsDateString()
  date: string;
}

export class CreateAppointmentDto {
  @ApiProperty()
  @IsString()
  doctor_id: string;

  @ApiProperty()
  @IsString()
  slot_id: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  notes?: string;
}

export class RescheduleDto {
  @ApiProperty()
  @IsString()
  new_slot_id: string;
}

export class CancelDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  reason?: string;
}

export class TeleRadiologyDto {
  @ApiProperty()
  @IsString()
  study_id: string;

  @ApiProperty()
  @IsString()
  priority: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  notes?: string;
}

export class BooleanStatusDto {
  @ApiProperty()
  @IsBoolean()
  status: boolean;
}
