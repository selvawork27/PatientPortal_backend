import { Controller, Delete, Get, Param, Post, UploadedFile, UseGuards, UseInterceptors } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBearerAuth, ApiConsumes, ApiTags } from '@nestjs/swagger';
import { CurrentPatient } from '../../common/decorators/current-patient.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { JwtPatientPayload } from '../../common/request-context';
import { DocumentsService, UploadedDocumentFile } from './documents.service';

@ApiTags('Documents')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('documents')
export class DocumentsController {
  constructor(private readonly documents: DocumentsService) {}

  @Post('upload')
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('file'))
  upload(@CurrentPatient() user: JwtPatientPayload, @UploadedFile() file?: UploadedDocumentFile) {
    return this.documents.upload(user.patient_id, user.tenant_id, file);
  }

  @Get()
  list(@CurrentPatient() user: JwtPatientPayload) {
    return this.documents.list(user.patient_id, user.tenant_id);
  }

  @Delete(':id')
  remove(@CurrentPatient() user: JwtPatientPayload, @Param('id') id: string) {
    return this.documents.remove(user.patient_id, user.tenant_id, id);
  }
}
