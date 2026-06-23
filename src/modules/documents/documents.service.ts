import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { DocumentType, PortalDocument, PortalPatient } from '../../entities';
import { SmartHMSService } from '../../integrations/smarthms/smarthms.service';

export type UploadedDocumentFile = {
  originalname: string;
  size: number;
};

@Injectable()
export class DocumentsService {
  constructor(
    @InjectRepository(PortalDocument) private readonly documents: Repository<PortalDocument>,
    @InjectRepository(PortalPatient) private readonly patients: Repository<PortalPatient>,
    private readonly hms: SmartHMSService,
  ) {}

  async upload(patientId: string, tenantId: string, file?: UploadedDocumentFile) {
    if (!file) throw new BadRequestException('File is required');
    const s3Key = `${tenantId}/${patientId}/${Date.now()}-${file.originalname}`;
    return this.documents.save(
      this.documents.create({
        patientId,
        tenantId,
        documentType: DocumentType.UPLOADED,
        fileName: file.originalname,
        s3Key,
        fileSize: String(file.size),
      }),
    );
  }

  async list(patientId: string, tenantId: string) {
    const [portalDocs, patient] = await Promise.all([
      this.documents.find({ where: { patientId, tenantId }, order: { uploadedAt: 'DESC' } }),
      this.patients.findOne({ where: { id: patientId, tenantId } }),
    ]);
    const hmsToken = typeof patient?.hmsProfileJson?.hms_token === 'string' ? patient.hmsProfileJson.hms_token : undefined;
    const hmsDocs = hmsToken ? await this.hms.getPortalDocuments(hmsToken).catch(() => []) : [];
    return [...hmsDocs, ...portalDocs];
  }

  async remove(patientId: string, tenantId: string, id: string) {
    const document = await this.documents.findOne({ where: { id, patientId, tenantId } });
    if (!document) throw new NotFoundException('Document not found');
    if (document.documentType !== DocumentType.UPLOADED) throw new BadRequestException('Only uploaded documents can be deleted');
    await this.documents.softDelete({ id, patientId, tenantId });
    return { message: 'Document deleted' };
  }
}
