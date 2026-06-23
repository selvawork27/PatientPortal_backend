import { NotFoundException } from '@nestjs/common';
import { AppointmentsService } from './appointments.service';

describe('AppointmentsService', () => {
  it('loads appointment details by patient and tenant scope', async () => {
    const repo = {
      findOne: jest.fn().mockResolvedValue({ id: 'appt-1', patientId: 'patient-1', tenantId: 'tenant-1' }),
    };
    const service = new AppointmentsService(repo as any, {} as any, {} as any);

    await expect(service.findOne('appt-1', 'patient-1', 'tenant-1')).resolves.toEqual(expect.objectContaining({ id: 'appt-1' }));
    expect(repo.findOne).toHaveBeenCalledWith({ where: { id: 'appt-1', patientId: 'patient-1', tenantId: 'tenant-1' } });
  });

  it('throws when tenant-scoped appointment is missing', async () => {
    const service = new AppointmentsService({ findOne: jest.fn().mockResolvedValue(null) } as any, {} as any, {} as any);
    await expect(service.findOne('appt-1', 'patient-1', 'tenant-1')).rejects.toBeInstanceOf(NotFoundException);
  });
});
