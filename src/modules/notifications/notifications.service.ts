import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { NotificationChannel, NotificationStatus, PortalNotification, PortalNotificationPref } from '../../entities';

@Injectable()
export class NotificationsService {
  private readonly logger = new Logger(NotificationsService.name);

  constructor(
    @InjectRepository(PortalNotification) private readonly notifications: Repository<PortalNotification>,
    @InjectRepository(PortalNotificationPref) private readonly prefs: Repository<PortalNotificationPref>,
  ) {}

  async getPreferences(patientId: string, tenantId: string) {
    let pref = await this.prefs.findOne({ where: { patientId, tenantId } });
    if (!pref) {
      pref = await this.prefs.save(this.prefs.create({ patientId, tenantId, prefsJson: { sms: true, push: true, whatsapp: false, categories: {} } }));
    }
    return pref;
  }

  async updatePreferences(patientId: string, tenantId: string, prefsJson: Record<string, unknown>) {
    const existing = await this.getPreferences(patientId, tenantId);
    this.prefs.merge(existing, { prefsJson });
    return this.prefs.save(existing);
  }

  async sendSms(mobile: string, message: string, tenantId: string, patientId?: string) {
    this.logger.log(`SMS stub to ${mobile}: ${message}`);
    return this.notifications.save(
      this.notifications.create({
        patientId,
        tenantId,
        eventType: 'sms_stub',
        channel: NotificationChannel.SMS,
        status: NotificationStatus.SENT,
      }),
    );
  }

  async sendPush(patientId: string, title: string, body: string, tenantId: string) {
    this.logger.log(`Push stub to ${patientId}: ${title} - ${body}`);
    return this.notifications.save(
      this.notifications.create({
        patientId,
        tenantId,
        eventType: 'push_stub',
        channel: NotificationChannel.PUSH,
        status: NotificationStatus.SENT,
      }),
    );
  }

  async sendWhatsapp(mobile: string, message: string, tenantId: string, patientId?: string) {
    this.logger.log(`WhatsApp stub to ${mobile}: ${message}`);
    return this.notifications.save(
      this.notifications.create({
        patientId,
        tenantId,
        eventType: 'whatsapp_stub',
        channel: NotificationChannel.WHATSAPP,
        status: NotificationStatus.SENT,
      }),
    );
  }
}
