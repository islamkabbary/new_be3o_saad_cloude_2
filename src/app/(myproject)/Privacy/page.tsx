import LegalPage, { type LegalSection } from '@/app/_components/LegalPage'

const SECTIONS: LegalSection[] = [
  { id: 'priv-intro',     hKey: 'privacyIntroH',     bKey: 'privacyIntroB' },
  { id: 'priv-collect',   hKey: 'privacyCollectH',   bKey: 'privacyCollectB' },
  { id: 'priv-use',       hKey: 'privacyUseH',       bKey: 'privacyUseB' },
  { id: 'priv-cookies',   hKey: 'privacyCookiesH',   bKey: 'privacyCookiesB' },
  { id: 'priv-sharing',   hKey: 'privacySharingH',   bKey: 'privacySharingB' },
  { id: 'priv-retention', hKey: 'privacyRetentionH', bKey: 'privacyRetentionB' },
  { id: 'priv-rights',    hKey: 'privacyRightsH',    bKey: 'privacyRightsB' },
  { id: 'priv-security',  hKey: 'privacySecurityH',  bKey: 'privacySecurityB' },
  { id: 'priv-children',  hKey: 'privacyChildrenH',  bKey: 'privacyChildrenB' },
  { id: 'priv-changes',   hKey: 'privacyChangesH',   bKey: 'privacyChangesB' },
  { id: 'priv-contact',   hKey: 'privacyContactH',   bKey: 'privacyContactB' },
]

export default function Privacy() {
  return (
    <LegalPage
      titleKey="privacyTitle"
      lastUpdatedKey="privacyLastUpdated"
      leadKey="privacyLead"
      sections={SECTIONS}
    />
  )
}
