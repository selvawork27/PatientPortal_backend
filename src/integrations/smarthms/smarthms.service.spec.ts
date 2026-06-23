import { HttpException } from '@nestjs/common';
import { throwError } from 'rxjs';
import { SmartHMSService } from './smarthms.service';

describe('SmartHMSService', () => {
  it('wraps upstream errors in HttpException', async () => {
    const http = {
      request: jest.fn(() =>
        throwError(() => ({
          response: { status: 503, data: { error: 'down' } },
          message: 'Service unavailable',
        })),
      ),
    };
    const config = { get: jest.fn((key: string) => (key === 'HMS_BASE_URL' ? 'http://hms.test' : 'secret')) };
    const service = new SmartHMSService(http as any, config as any);

    await expect(service.getAvailableSlots('doc-1', '2026-06-23')).rejects.toBeInstanceOf(HttpException);
  });
});
