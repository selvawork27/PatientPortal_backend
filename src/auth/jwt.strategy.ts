import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { JwtPatientPayload } from '../common/request-context';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(config: ConfigService) {
    const publicKey = config.get<string>('jwt.publicKey');
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      algorithms: ['RS256'],
      secretOrKey: publicKey || 'development-public-key',
    });
  }

  validate(payload: JwtPatientPayload) {
    if (!payload.patient_id || !payload.tenant_id || !payload.session_id) {
      throw new UnauthorizedException('Invalid token payload');
    }
    return payload;
  }
}
