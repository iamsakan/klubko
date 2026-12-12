import { RoleShell, type Tab } from '@/features/shell/AppShell';

// Zasloni za STARŠE. Namesto ekip vidijo svoje otroke, namesto financ svoja plačila (RLS).
const TABS: Tab[] = [
  { name: 'index', href: '/stars', label: 'Domov', icon: 'home-outline', iconActive: 'home' },
  {
    name: 'calendar',
    href: '/stars/calendar',
    label: 'Koledar',
    icon: 'calendar-outline',
    iconActive: 'calendar',
  },
  {
    name: 'children',
    href: '/stars/children',
    label: 'Otroci',
    icon: 'people-outline',
    iconActive: 'people',
  },
  {
    name: 'inbox',
    href: '/stars/inbox',
    label: 'Obvestila',
    icon: 'notifications-outline',
    iconActive: 'notifications',
  },
  {
    name: 'payments',
    href: '/stars/payments',
    label: 'Plačila',
    icon: 'wallet-outline',
    iconActive: 'wallet',
  },
  { name: 'more', href: '/stars/more', label: 'Več', icon: 'menu-outline', iconActive: 'menu' },
];

export default function StarsLayout() {
  return <RoleShell role="stars" tabs={TABS} />;
}
