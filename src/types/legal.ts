import type { ConsentType } from './consent'

export interface LegalVersion {
  type: ConsentType
  version: string
  url?: string | null
  effective_at: string
}

export type LegalVersions = Record<ConsentType, LegalVersion>
