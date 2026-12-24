import { PRIVACY } from '@/features/legal/content';
import { LegalScreen } from '@/features/legal/LegalScreen';

// Javna stran /zasebnost (dostopna brez prijave)
export default function PrivacyPage() {
  return <LegalScreen document={PRIVACY} />;
}
