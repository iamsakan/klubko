import { TERMS } from '@/features/legal/content';
import { LegalScreen } from '@/features/legal/LegalScreen';

// Javna stran /pogoji (dostopna brez prijave)
export default function TermsPage() {
  return <LegalScreen document={TERMS} />;
}
