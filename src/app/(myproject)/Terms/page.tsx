import LegalPage, { type LegalSection } from '@/app/_components/LegalPage'

const SECTIONS: LegalSection[] = [
  { id: 'terms-acceptance',  hKey: 'termsAcceptanceH',  bKey: 'termsAcceptanceB' },
  { id: 'terms-eligibility', hKey: 'termsEligibilityH', bKey: 'termsEligibilityB' },
  { id: 'terms-posting',     hKey: 'termsPostingH',     bKey: 'termsPostingB' },
  { id: 'terms-prohibited',  hKey: 'termsProhibitedH',  bKey: 'termsProhibitedB' },
  { id: 'terms-conduct',     hKey: 'termsConductH',     bKey: 'termsConductB' },
  { id: 'terms-privacy',     hKey: 'termsPrivacyH',     bKey: 'termsPrivacyB' },
  { id: 'terms-ip',          hKey: 'termsIpH',          bKey: 'termsIpB' },
  { id: 'terms-disclaimer',  hKey: 'termsDisclaimerH',  bKey: 'termsDisclaimerB' },
  { id: 'terms-changes',     hKey: 'termsChangesH',     bKey: 'termsChangesB' },
  { id: 'terms-contact',     hKey: 'termsContactH',     bKey: 'termsContactB' },
]

export default function Terms() {
  return (
    <LegalPage
      titleKey="termsTitle"
      lastUpdatedKey="termsLastUpdated"
      leadKey="termsLead"
      sections={SECTIONS}
    />
  )
}
