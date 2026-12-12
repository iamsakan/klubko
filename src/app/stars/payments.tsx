import { ComingSoon } from '@/features/shell/ComingSoon';

// TODO (modul Računi): računi za otroke starša (RLS vrne samo te) in njihovo stanje (odprt, plačan).
export default function Payments() {
  return (
    <ComingSoon
      title="Plačila"
      subtitle="Računi za vaše otroke"
      icon="wallet-outline"
      message="Tu bodo računi za vaše otroke."
    />
  );
}
