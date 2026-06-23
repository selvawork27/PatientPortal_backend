import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { MessageSenderType, PortalMessage, PortalMessageThread } from '../../entities';
import { CreateThreadDto, MessageDto } from '../shared-dto';

@Injectable()
export class MessagesService {
  constructor(
    @InjectRepository(PortalMessageThread) private readonly threads: Repository<PortalMessageThread>,
    @InjectRepository(PortalMessage) private readonly messages: Repository<PortalMessage>,
  ) {}

  list(patientId: string, tenantId: string) {
    return this.threads.find({ where: { patientId, tenantId }, order: { lastMessageAt: 'DESC' } });
  }

  async create(patientId: string, tenantId: string, dto: CreateThreadDto) {
    const thread = await this.threads.save(this.threads.create({ patientId, tenantId, subject: dto.subject, lastMessageAt: new Date() }));
    const message = await this.messages.save(
      this.messages.create({
        threadId: thread.id,
        patientId,
        tenantId,
        senderType: MessageSenderType.PATIENT,
        body: dto.message,
        attachmentsJson: dto.attachments || [],
      }),
    );
    return { thread, message };
  }

  async get(patientId: string, tenantId: string, threadId: string) {
    const thread = await this.threads.findOne({ where: { id: threadId, patientId, tenantId } });
    if (!thread) throw new NotFoundException('Thread not found');
    const messages = await this.messages.find({ where: { threadId, patientId, tenantId }, order: { createdAt: 'ASC' } });
    return { thread, messages };
  }

  async reply(patientId: string, tenantId: string, threadId: string, dto: MessageDto) {
    await this.get(patientId, tenantId, threadId);
    const message = await this.messages.save(
      this.messages.create({
        threadId,
        patientId,
        tenantId,
        senderType: MessageSenderType.PATIENT,
        body: dto.message,
        attachmentsJson: dto.attachments || [],
      }),
    );
    await this.threads.update({ id: threadId, patientId, tenantId }, { lastMessageAt: new Date() });
    return message;
  }
}
