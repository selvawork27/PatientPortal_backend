import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PortalPatient } from '../../entities';
import { SimpliRadService } from '../../integrations/simplirad/simplirad.service';
import { TeleRadiologyDto } from '../shared-dto';

@Injectable()
export class TeleRadiologyService {
  constructor(
    @InjectRepository(PortalPatient) private readonly patients: Repository<PortalPatient>,
    private readonly simplirad: SimpliRadService,
  ) {}

  private async hmsId(patientId: string, tenantId: string) {
    return (await this.patients.findOneByOrFail({ id: patientId, tenantId })).hmsPatientId;
  }

  async request(patientId: string, tenantId: string, dto: TeleRadiologyDto) {
    return this.simplirad.submitTeleRadiologyRequest({
      patient_id: await this.hmsId(patientId, tenantId),
      study_id: dto.study_id,
      priority: dto.priority,
      notes: dto.notes || '',
    });
  }

  async list(patientId: string, tenantId: string) {
    return this.simplirad.getTeleRadiologyRequests(await this.hmsId(patientId, tenantId));
  }
}
