import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { JwtPatientPayload } from '../../common/request-context';
import { PortalDependent, PortalPatient } from '../../entities';
import { SmartHMSService } from '../../integrations/smarthms/smarthms.service';
import { LinkDependentDto, PermissionsDto, SwitchDependentDto } from '../shared-dto';

@Injectable()
export class DependentsService {
  constructor(
    @InjectRepository(PortalDependent) private readonly dependents: Repository<PortalDependent>,
    @InjectRepository(PortalPatient) private readonly patients: Repository<PortalPatient>,
    private readonly hms: SmartHMSService,
    private readonly jwt: JwtService,
    private readonly config: ConfigService,
  ) {}

  list(patientId: string, tenantId: string) {
    return this.dependents.find({ where: { primaryPatientId: patientId, tenantId }, relations: { dependentPatient: true } });
  }

  async link(patientId: string, tenantId: string, dto: LinkDependentDto) {
    const hmsPatient = await this.hms.findPatientByMrn(dto.mrn, tenantId);
    if (hmsPatient.dob && hmsPatient.dob !== dto.dob) throw new BadRequestException('Dependent DOB does not match');
    let dependent = await this.patients.findOne({ where: { tenantId, hmsPatientId: hmsPatient.hms_patient_id } });
    if (!dependent) {
      dependent = await this.patients.save(
        this.patients.create({
          tenantId,
          hmsPatientId: hmsPatient.hms_patient_id,
          mobile: hmsPatient.mobile,
          email: hmsPatient.email,
          isVerified: true,
        }),
      );
    }
    return this.dependents.save(
      this.dependents.create({
        tenantId,
        primaryPatientId: patientId,
        dependentPatientId: dependent.id,
        relationship: dto.relationship,
        permissionsJson: { appointments: true, records: true, billing: true },
      }),
    );
  }

  async remove(patientId: string, tenantId: string, id: string) {
    const result = await this.dependents.delete({ id, primaryPatientId: patientId, tenantId });
    if (!result.affected) throw new NotFoundException('Dependent not found');
    return { message: 'Dependent unlinked' };
  }

  async permissions(patientId: string, tenantId: string, id: string, dto: PermissionsDto) {
    const dependent = await this.dependents.findOne({ where: { id, primaryPatientId: patientId, tenantId } });
    if (!dependent) throw new NotFoundException('Dependent not found');
    dependent.permissionsJson = dto.permissions;
    return this.dependents.save(dependent);
  }

  async switch(user: JwtPatientPayload, dto: SwitchDependentDto) {
    const dependent = await this.dependents.findOne({
      where: { primaryPatientId: user.patient_id, dependentPatientId: dto.patient_id, tenantId: user.tenant_id },
    });
    if (!dependent) throw new NotFoundException('Dependent not found');
    const patient = await this.patients.findOneByOrFail({ id: dto.patient_id, tenantId: user.tenant_id });
    const privateKey = this.config.get<string>('jwt.privateKey');
    if (!privateKey) throw new BadRequestException('JWT private key is not configured');
    return {
      access_token: await this.jwt.signAsync(
        {
          patient_id: patient.id,
          tenant_id: patient.tenantId,
          session_id: user.session_id,
          hms_patient_id: patient.hmsPatientId,
        },
        { privateKey, algorithm: 'RS256', expiresIn: Number(this.config.get('jwt.accessTtl') || 900) },
      ),
    };
  }
}
