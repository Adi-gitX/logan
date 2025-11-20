export type StylePreset = 'modern' | 'minimal' | 'premium' | 'dark-first';

export interface LogoGenerationInput {
  brandDescription: string;
  referenceImages?: string[]; // Base64 or URLs
  stylePreset: StylePreset;
  seed?: number;
}

export interface JobStatus {
  id: string;
  status: 'queued' | 'running' | 'failed' | 'completed';
  progress: number;
  result?: {
    brandkitUrl: string;
    metadata: any;
  };
  error?: string;
}

export interface ProcessingOptions {
  width: number;
  height: number;
  format: 'png' | 'svg';
}
