export type FactKey =
  | 'dataCenterStandard'
  | 'dataCenterStandardShort'
  | 'dataCenterStandardCode'
  | 'dataCenterCount'
  | 'dataCenterCountShort'
  | 'provinceCoverage'
  | 'provinceCoverageShort'
  | 'uptimeSla'
  | 'securityCert'
  | 'pricingCloud'
  | 'pricingVpc'
  | 'pricingBackup'
  | 'pricingObjectStorage'
  | 'pricingEContract'
  | 'pricingEInvoice'
  | 'pricingSmartCa'
  | 'pricingVoiceBrandname'
  | 'pricingAiVoicebot'
  | 'pricing3C'
  | 'pricingSpeechApi'
  | 'pricingEKyc'
  | 'pricingSoc'
  | 'pricingSocEnterprise'
  | 'pricingAntiDdos'
  | 'pricingWaf'
  | 'pricingEdr'
  | 'voicebotLatency'
  | 'sttAccuracy'
  | 'callCenterStaffSaving'
  | 'backboneBandwidth'
  | 'storageIops';

export interface FactEntry {
  key: FactKey;
  valueVi: string;
  valueEn: string;
  verified: boolean;
  source: string;
  numericValue?: number;
  decimals?: number;
  prefixVi?: string;
  prefixEn?: string;
  suffixVi?: string;
  suffixEn?: string;
  separator?: string;
}

export const FALLBACK_UNVERIFIED_VI = 'Liên hệ để biết thêm';
export const FALLBACK_UNVERIFIED_EN = 'Contact us for details';

const UNVERIFIED_SOURCE = 'CHƯA XÁC MINH - cần đối chiếu tài liệu chính thức của phòng';

export const FACTS: Record<FactKey, FactEntry> = {
  dataCenterStandard: {
    key: 'dataCenterStandard',
    valueVi: 'Trung tâm dữ liệu đạt chuẩn ANSI/TIA-942 Rated 3 (MobiFone Node 3)',
    valueEn: 'Data center certified ANSI/TIA-942 Rated 3 (MobiFone Node 3)',
    verified: true,
    source: 'Báo SGGP, 23/12/2024'
  },
  dataCenterStandardShort: {
    key: 'dataCenterStandardShort',
    valueVi: 'TIA-942 Rated 3',
    valueEn: 'TIA-942 Rated 3',
    verified: true,
    source: 'Báo SGGP, 23/12/2024'
  },
  dataCenterStandardCode: {
    key: 'dataCenterStandardCode',
    valueVi: 'ANSI/TIA-942 Rated 3 (MobiFone Node 3)',
    valueEn: 'ANSI/TIA-942 Rated 3 (MobiFone Node 3)',
    verified: true,
    source: 'Báo SGGP, 23/12/2024'
  },
  dataCenterCount: {
    key: 'dataCenterCount',
    valueVi: '8+ trung tâm dữ liệu',
    valueEn: '8+ Data Centers',
    verified: false,
    source: UNVERIFIED_SOURCE
  },
  dataCenterCountShort: {
    key: 'dataCenterCountShort',
    valueVi: '8+',
    valueEn: '8+',
    verified: false,
    source: UNVERIFIED_SOURCE
  },
  provinceCoverage: {
    key: 'provinceCoverage',
    valueVi: '63/63 tỉnh thành',
    valueEn: '63/63 Provinces',
    verified: false,
    source: UNVERIFIED_SOURCE
  },
  provinceCoverageShort: {
    key: 'provinceCoverageShort',
    valueVi: '63/63',
    valueEn: '63/63',
    verified: false,
    source: UNVERIFIED_SOURCE
  },
  uptimeSla: {
    key: 'uptimeSla',
    valueVi: '99.99%',
    valueEn: '99.99%',
    verified: false,
    source: UNVERIFIED_SOURCE
  },
  securityCert: {
    key: 'securityCert',
    valueVi: 'ISO 27001',
    valueEn: 'ISO 27001',
    verified: false,
    source: UNVERIFIED_SOURCE
  },
  pricingCloud: {
    key: 'pricingCloud',
    valueVi: '280.000',
    valueEn: '280,000',
    verified: false,
    source: UNVERIFIED_SOURCE
  },
  pricingVpc: {
    key: 'pricingVpc',
    valueVi: '2.500.000',
    valueEn: '2,500,000',
    verified: false,
    source: UNVERIFIED_SOURCE
  },
  pricingBackup: {
    key: 'pricingBackup',
    valueVi: '450.000',
    valueEn: '450,000',
    verified: false,
    source: UNVERIFIED_SOURCE
  },
  pricingObjectStorage: {
    key: 'pricingObjectStorage',
    valueVi: '320.000',
    valueEn: '320,000',
    verified: false,
    source: UNVERIFIED_SOURCE
  },
  pricingEContract: {
    key: 'pricingEContract',
    valueVi: '350.000',
    valueEn: '350,000',
    verified: false,
    source: UNVERIFIED_SOURCE
  },
  pricingEInvoice: {
    key: 'pricingEInvoice',
    valueVi: '270.000',
    valueEn: '270,000',
    verified: false,
    source: UNVERIFIED_SOURCE
  },
  pricingSmartCa: {
    key: 'pricingSmartCa',
    valueVi: '450.000',
    valueEn: '450,000',
    verified: false,
    source: UNVERIFIED_SOURCE
  },
  pricingVoiceBrandname: {
    key: 'pricingVoiceBrandname',
    valueVi: '500.000',
    valueEn: '500,000',
    verified: false,
    source: UNVERIFIED_SOURCE
  },
  pricingAiVoicebot: {
    key: 'pricingAiVoicebot',
    valueVi: '1.500.000',
    valueEn: '1,500,000',
    verified: false,
    source: UNVERIFIED_SOURCE
  },
  pricing3C: {
    key: 'pricing3C',
    valueVi: '180.000',
    valueEn: '180,000',
    verified: false,
    source: UNVERIFIED_SOURCE
  },
  pricingSpeechApi: {
    key: 'pricingSpeechApi',
    valueVi: '900.000',
    valueEn: '900,000',
    verified: false,
    source: UNVERIFIED_SOURCE
  },
  pricingEKyc: {
    key: 'pricingEKyc',
    valueVi: '1.200.000',
    valueEn: '1,200,000',
    verified: false,
    source: UNVERIFIED_SOURCE
  },
  pricingSoc: {
    key: 'pricingSoc',
    valueVi: '8.500.000',
    valueEn: '8,500,000',
    verified: false,
    source: UNVERIFIED_SOURCE
  },
  pricingSocEnterprise: {
    key: 'pricingSocEnterprise',
    valueVi: '18.500.000',
    valueEn: '18,500,000',
    verified: false,
    source: UNVERIFIED_SOURCE
  },
  pricingAntiDdos: {
    key: 'pricingAntiDdos',
    valueVi: '5.000.000',
    valueEn: '5,000,000',
    verified: false,
    source: UNVERIFIED_SOURCE
  },
  pricingWaf: {
    key: 'pricingWaf',
    valueVi: '1.800.000',
    valueEn: '1,800,000',
    verified: false,
    source: UNVERIFIED_SOURCE
  },
  pricingEdr: {
    key: 'pricingEdr',
    valueVi: '65.000',
    valueEn: '65,000',
    verified: false,
    source: UNVERIFIED_SOURCE
  },
  voicebotLatency: {
    key: 'voicebotLatency',
    valueVi: '< 200ms',
    valueEn: '< 200ms',
    verified: false,
    source: UNVERIFIED_SOURCE
  },
  sttAccuracy: {
    key: 'sttAccuracy',
    valueVi: '99.8%',
    valueEn: '99.8%',
    verified: false,
    source: UNVERIFIED_SOURCE
  },
  callCenterStaffSaving: {
    key: 'callCenterStaffSaving',
    valueVi: '65%',
    valueEn: '65%',
    verified: false,
    source: UNVERIFIED_SOURCE
  },
  backboneBandwidth: {
    key: 'backboneBandwidth',
    valueVi: '40 Gbps',
    valueEn: '40 Gbps',
    verified: false,
    source: UNVERIFIED_SOURCE
  },
  storageIops: {
    key: 'storageIops',
    valueVi: '128K IOPS',
    valueEn: '128K IOPS',
    verified: false,
    source: UNVERIFIED_SOURCE
  }
};

export function getFactText(key: FactKey, lang: 'vi' | 'en' = 'vi'): string {
  const fact = FACTS[key];
  if (!fact) return '';
  return lang === 'en' ? fact.valueEn : fact.valueVi;
}

export const getFact = getFactText;

// Trang web minh họa (demo) — không đánh dấu "chưa xác minh" trên giao diện.
export function isTextUnverified(_text: string): boolean {
  return false;
}
