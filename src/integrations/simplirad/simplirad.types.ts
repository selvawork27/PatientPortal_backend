export type SimpliRadReport = {
  report_id: string;
  study_type?: string;
  body_part?: string;
  study_date?: string;
  radiologist_name?: string;
  report_text?: string;
  status?: string;
  thumbnail_url?: string;
};

export type SimpliRadTeleRequest = Record<string, unknown>;
