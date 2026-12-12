import { RoleShell, type Tab } from '@/features/shell/AppShell';

// Zasloni za VODSTVO KLUBA (admin). Seznam določa zavihke v meniju in njihov vrstni red.
// name = ime datoteke/mape v src/app/admin, href = URL.
const TABS: Tab[] = [
  { name: 'index', href: '/admin', label: 'Domov', icon: 'home-outline', iconActive: 'home' },
  {
    name: 'calendar',
    href: '/admin/calendar',
    label: 'Koledar',
    icon: 'calendar-outline',
    iconActive: 'calendar',
  },
  { name: 'teams', href: '/admin/teams', label: 'Ekipe', icon: 'shirt-outline', iconActive: 'shirt' },
  {
    name: 'inbox',
    href: '/admin/inbox',
    label: 'Obvestila',
    icon: 'notifications-outline',
    iconActive: 'notifications',
  },
  { name: 'finance', href: '/admin/finance', label: 'Finance', icon: 'wallet-outline', iconActive: 'wallet' },
  { name: 'more', href: '/admin/more', label: 'Več', icon: 'menu-outline', iconActive: 'menu' },
];

export default function AdminLayout() {
  return <RoleShell role="admin" tabs={TABS} />;
}
