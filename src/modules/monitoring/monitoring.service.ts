import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Between, FindOptionsWhere, LessThanOrEqual, MoreThanOrEqual, Repository } from 'typeorm';
import { PortalMedReminder, PortalPatient, PortalVital } from '../../entities';
import { SmartHMSService } from '../../integrations/smarthms/smarthms.service';
import { ReminderDto, VitalDto } from '../shared-dto';

@Injectable()
export class MonitoringService {
  constructor(
    @InjectRepository(PortalVital) private readonly vitals: Repository<PortalVital>,
    @InjectRepository(PortalMedReminder) private readonly reminders: Repository<PortalMedReminder>,
    @InjectRepository(PortalPatient) private readonly patients: Repository<PortalPatient>,
    private readonly hms: SmartHMSService,
  ) {}

  createVital(patientId: string, tenantId: string, dto: VitalDto) {
    return this.vitals.save(
      this.vitals.create({
        patientId,
        tenantId,
        vitalType: dto.type,
        value: dto.value.toFixed(2),
        unit: dto.unit,
        measurementMethod: dto.measurement_method,
        notes: dto.notes,
        recordedAt: dto.timestamp ? new Date(dto.timestamp) : new Date(),
      }),
    );
  }

  listVitals(patientId: string, tenantId: string, query: any) {
    const where: FindOptionsWhere<PortalVital> = { patientId, tenantId };
    if (query.type) where.vitalType = query.type;
    if (query.date_from && query.date_to) where.recordedAt = Between(new Date(query.date_from), new Date(query.date_to));
    else if (query.date_from) where.recordedAt = MoreThanOrEqual(new Date(query.date_from));
    else if (query.date_to) where.recordedAt = LessThanOrEqual(new Date(query.date_to));
    return this.vitals.find({ where, order: { recordedAt: 'ASC' } });
  }

  createReminder(patientId: string, tenantId: string, dto: ReminderDto) {
    return this.reminders.save(
      this.reminders.create({
        patientId,
        tenantId,
        medicationName: dto.medication_name,
        dose: dto.dose,
        frequency: dto.frequency,
        timesJson: dto.times,
        startDate: dto.start_date,
        endDate: dto.end_date,
      }),
    );
  }

  remindersList(patientId: string, tenantId: string) {
    return this.reminders.find({ where: { patientId, tenantId, active: true }, order: { createdAt: 'DESC' } });
  }

  dose(id: string) {
    return { reminder_id: id, message: 'Dose tracking pending' };
  }

  async careplan(patientId: string, tenantId: string) {
    const patient = await this.patients.findOneByOrFail({ id: patientId, tenantId });
    return this.hms.getCarePlan(patient.hmsPatientId);
  }
}
