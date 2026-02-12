
export enum Step {
  PRODUCT_NAME = 'PRODUCT_NAME',
  VOLTAGE = 'VOLTAGE',
  WIRELESS = 'WIRELESS',
  PURPOSE = 'PURPOSE',
  ENVIRONMENT = 'ENVIRONMENT',
  REPORT = 'REPORT',
  VERIFY_CERTIFICATE = 'VERIFY_CERTIFICATE'
}

export interface ProductData {
  name: string;
  voltage: string;
  hasWireless: boolean;
  purpose: string;
  environment: string;
  image?: string;
}

export interface RegulatoryReport {
  regulations: string;
  tests: string;
  certification: string;
  warnings: string;
  thinkingProcess?: string;
  // Added sources for search grounding results
  sources?: { title: string; uri: string }[];
}

export interface CertificateAnalysis {
  status: 'valid' | 'warning' | 'invalid';
  issuer: string;
  isAccredited: boolean;
  standardsMatch: boolean;
  foundStandards: string[];
  expiryDate: string;
  summary: string;
  recommendations: string;
}
