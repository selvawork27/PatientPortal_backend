import { Body, Controller, Delete, Get, Param, Post, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { Request } from 'express';
import { CurrentPatient } from '../../common/decorators/current-patient.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { JwtPatientPayload } from '../../common/request-context';
import { AuthService } from './auth.service';
import { LinkAbhaDto, LoginDto, LogoutDto, RefreshTokenDto, RequestOtpDto, VerifyOtpDto } from './dto/auth.dto';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Throttle({ default: { limit: 3, ttl: 60000 } })
  @Post('otp/request')
  requestOtp(@Body() dto: RequestOtpDto) {
    return this.auth.requestOtp(dto);
  }

  @Throttle({ default: { limit: 3, ttl: 60000 } })
  @Post('otp/verify')
  verifyOtp(@Body() dto: VerifyOtpDto, @Req() req: Request) {
    return this.auth.verifyOtp(dto, { ip: req.ip, userAgent: req.headers['user-agent'] });
  }

  @Throttle({ default: { limit: 3, ttl: 60000 } })
  @Post('login')
  login(@Body() dto: LoginDto, @Req() req: Request) {
    return this.auth.login(dto, { ip: req.ip, userAgent: req.headers['user-agent'] });
  }

  @Post('refresh')
  refresh(@Body() dto: RefreshTokenDto, @Req() req: Request) {
    return this.auth.refreshToken(dto.refresh_token, { ip: req.ip, userAgent: req.headers['user-agent'] });
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Post('logout')
  logout(@CurrentPatient() user: JwtPatientPayload, @Body() dto: LogoutDto) {
    return this.auth.logout(dto.session_id || user.session_id);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Get('sessions')
  sessions(@CurrentPatient() user: JwtPatientPayload) {
    return this.auth.getSessions(user.patient_id);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Delete('sessions/:id')
  revoke(@CurrentPatient() user: JwtPatientPayload, @Param('id') id: string) {
    return this.auth.revokeSession(id, user.patient_id);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Post('abha/link')
  linkAbha(@CurrentPatient() user: JwtPatientPayload, @Body() dto: LinkAbhaDto) {
    return this.auth.linkAbha(user.patient_id, dto.abha_id);
  }
}
