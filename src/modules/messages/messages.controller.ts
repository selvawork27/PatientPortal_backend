import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { CurrentPatient } from '../../common/decorators/current-patient.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { JwtPatientPayload } from '../../common/request-context';
import { CreateThreadDto, MessageDto } from '../shared-dto';
import { MessagesService } from './messages.service';

@ApiTags('Messages')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('messages')
export class MessagesController {
  constructor(private readonly messages: MessagesService) {}

  @Get()
  list(@CurrentPatient() user: JwtPatientPayload) {
    return this.messages.list(user.patient_id, user.tenant_id);
  }

  @Post()
  create(@CurrentPatient() user: JwtPatientPayload, @Body() dto: CreateThreadDto) {
    return this.messages.create(user.patient_id, user.tenant_id, dto);
  }

  @Get(':thread_id')
  get(@CurrentPatient() user: JwtPatientPayload, @Param('thread_id') id: string) {
    return this.messages.get(user.patient_id, user.tenant_id, id);
  }

  @Post(':thread_id/reply')
  reply(@CurrentPatient() user: JwtPatientPayload, @Param('thread_id') id: string, @Body() dto: MessageDto) {
    return this.messages.reply(user.patient_id, user.tenant_id, id, dto);
  }
}
