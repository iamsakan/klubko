import { RoleShell, type Tab } from '@/features/shell/AppShell';

// Zasloni za TRENERJA. Trener nima financ; pri ekipah vidi samo ekipe, ki jih trenira (RLS).
const TABS: Tab[] = [
  { name: 'index', href: '/trener', label: 'Domov', icon: 'home-outline', iconActive: 'home' },
  {
    name: 'calendar',
    href: '/trener/calendar',
    label: 'Koledar',
    icon: 'calendar-outline',
    iconActive: 'calendar',
  },
  { name: 'teams', href: '/trener/teams', label: 'Ekipe', icon: 'shirt-outline', iconActive: 'shirt' },
  {
    name: 'inbox',
    href: '/trener/inbox',
    label: 'Obvestila',
    icon: 'notifications-outline',
    iconActive: 'notifications',
  },
  { name: 'more', href: '/trener/more', label: 'Več', icon: 'menu-outline', iconActive: 'menu' },
];

export default function TrenerLayout() {
  return <RoleShell role="trener" tabs={TABS} />;
}
