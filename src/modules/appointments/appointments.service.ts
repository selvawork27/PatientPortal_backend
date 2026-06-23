import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AppointmentStatus, PortalAppointment, PortalPatient } from '../../entities';
import { SmartHMSService } from '../../integrations/smarthms/smarthms.service';
import { CancelDto, CreateAppointmentDto, RescheduleDto } from '../shared-dto';

@Injectable()
export class AppointmentsService {
  constructor(
    @InjectRepository(PortalAppointment) private readonly appointments: Repository<PortalAppointment>,
    @InjectRepository(PortalPatient) private readonly patients: Repository<PortalPatient>,
    private readonly hms: SmartHMSService,
  ) {}

  private hmsToken(patient: PortalPatient) {
    return typeof patient.hmsProfileJson?.hms_token === 'string' ? patient.hmsProfileJson.hms_token : undefined;
  }

  async getSlots(patientId: string, tenantId: string, doctorId: string, date: string) {
    const patient = await this.patients.findOneByOrFail({ id: patientId, tenantId });
    const token = this.hmsToken(patient);
    if (!token) return this.hms.getAvailableSlots(doctorId, date);
    const days = await this.hms.getPortalAppointmentSlots(token, doctorId, date, date);
    return (days[0]?.slots || []).map((slot) => ({
      slot_id: slot.start,
      time: slot.time,
      available: true,
    }));
  }

  async getDoctors(patientId: string, tenantId: string) {
    const patient = await this.patients.findOneByOrFail({ id: patientId, tenantId });
    const token = this.hmsToken(patient);
    return token ? this.hms.getPortalAppointmentDoctors(token).catch(() => []) : [];
  }

  async create(patientId: string, tenantId: string, dto: CreateAppointmentDto) {
    const patient = await this.patients.findOneByOrFail({ id: patientId, tenantId });
    const token = this.hmsToken(patient);
    const hmsResult = token
      ? await this.hms.createPortalAppointment(token, {
          doctor_id: dto.doctor_id,
          start_time: dto.slot_id,
          end_time: dto.slot_id,
          notes: dto.notes,
        })
      : await this.hms.createAppointment({
          patient_id: patient.hmsPatientId,
          doctor_id: dto.doctor_id,
          slot_id: dto.slot_id,
          notes: dto.notes,
          tenant_id: tenantId,
        });
    return this.appointments.save(
      this.appointments.create({
        patientId,
        tenantId,
        hmsAppointmentId: hmsResult.hms_appointment_id,
        doctorId: dto.doctor_id,
        slotId: dto.slot_id,
      }),
    );
  }

  async findAll(patientId: string, tenantId: string, page = 1, limit = 10) {
    const patient = await this.patients.findOneByOrFail({ id: patientId, tenantId });
    const token = this.hmsToken(patient);
    if (token) {
      const appointments = await this.hms.getPortalAppointments(token).catch(() => []);
      return [appointments, appointments.length] as [Record<string, unknown>[], number];
    }
    return this.appointments.findAndCount({
      where: { patientId, tenantId },
      skip: (page - 1) * limit,
      take: limit,
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: string, patientId: string, tenantId: string) {
    const item = await this.appointments.findOne({ where: { id, patientId, tenantId } });
    if (!item) throw new NotFoundException('Appointment not found');
    return item;
  }

  async reschedule(id: string, patientId: string, tenantId: string, dto: RescheduleDto) {
    const item = await this.findOne(id, patientId, tenantId);
    await this.hms.rescheduleAppointment(item.hmsAppointmentId, dto.new_slot_id);
    item.slotId = dto.new_slot_id;
    item.status = AppointmentStatus.CONFIRMED;
    return this.appointments.save(item);
  }

  async cancel(id: string, patientId: string, tenantId: string, dto: CancelDto) {
    const item = await this.findOne(id, patientId, tenantId);
    const patient = await this.patients.findOneByOrFail({ id: patientId, tenantId });
    const token = this.hmsToken(patient);
    if (token) await this.hms.cancelPortalAppointment(token, item.hmsAppointmentId);
    else await this.hms.cancelAppointment(item.hmsAppointmentId, dto.reason || 'Cancelled by patient');
    item.status = AppointmentStatus.CANCELLED;
    item.cancellationReason = dto.reason;
    return this.appointments.save(item);
  }

  async queue(id: string, patientId: string, tenantId: string) {
    const item = await this.findOne(id, patientId, tenantId);
    return this.hms.getQueuePosition(item.hmsAppointmentId);
  }
}
