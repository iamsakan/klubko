import { Redirect, router, type Href } from 'expo-router';
import { TabList, TabSlot, TabTrigger, Tabs, type TabTriggerSlotProps } from 'expo-router/ui';
import type { ComponentRef, ReactNode, Ref } from 'react';
import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { ClubRole } from '@/features/auth/api';
import { useAuth } from '@/features/auth/AuthProvider';
import {
  Avatar,
  colors,
  Icon,
  Logo,
  MIN_TOUCH,
  radii,
  spacing,
  Text,
  WIDE_BREAKPOINT,
  type IconName,
} from '@/ui';

// En zavihek v meniju
export interface Tab {
  name: string; // ime zaslona v mapi vloge, npr. 'calendar' za src/app/admin/calendar.tsx
  href: Href; // URL zaslona, npr. '/admin/calendar'
  label: string;
  icon: IconName; // ikona, ko zavihek ni izbran
  iconActive: IconName; // ikona izbranega zavihka (polna)
}

// Layout za skupino zaslonov ene vloge (src/app/admin, src/app/trener, src/app/stars).
// Če uporabnik nima te vloge v izbranem klubu (npr. starš ročno vpiše /admin), ga pošljemo
// na začetek, ki ga preusmeri na njegove zaslone.
// POZOR: to je samo udobje za uporabnika. Prava zaščita podatkov je RLS v bazi –
// tudi če bi kdo prišel na tuj zaslon, ne bi dobil nobenih tujih podatkov.
export function RoleShell({ role, tabs }: { role: ClubRole; tabs: Tab[] }) {
  const auth = useAuth();
  if (auth.loading) return null;
  if (!auth.session || auth.role !== role) return <Redirect href="/" />;
  return <AppShell role={role} tabs={tabs} />;
}

// Ogrodje prijavljenega dela aplikacije (kot v referenci):
// - širok zaslon (web): stranski meni levo, vsebina desno
// - ozek zaslon (telefon): zgoraj vrstica z logotipom, klubom in sličico, nato vsebina, spodaj zavihki
// Tabs/TabList/TabTrigger/TabSlot so gradniki Expo Routerja za lasten videz zavihkov:
// TabTrigger je gumb, ki odpre zaslon (href), TabSlot pa prostor, kjer se izriše izbrani zaslon.
function AppShell({ role, tabs }: { role: ClubRole; tabs: Tab[] }) {
  const wide = useWindowDimensions().width >= WIDE_BREAKPOINT;
  const insets = useSafeAreaInsets();

  return (
    <Tabs style={[styles.flex, { flexDirection: wide ? 'row' : 'column' }]}>
      {wide ? (
        <TabList asChild>
          <Sidebar role={role}>
            {tabs.map((tab) => (
              <TabTrigger key={tab.name} name={tab.name} href={tab.href} asChild>
                <SideItem tab={tab} />
              </TabTrigger>
            ))}
          </Sidebar>
        </TabList>
      ) : null}

      {!wide ? <TopBar role={role} /> : null}

      {/* na širokem zaslonu ni zgornje vrstice, zato tu vsebino odmaknemo od vrha (npr. tablica) */}
      <View style={[styles.flex, wide ? { paddingTop: insets.top } : null]}>
        <TabSlot style={styles.flex} />
      </View>

      {!wide ? (
        <TabList asChild>
          <BottomBar>
            {tabs.map((tab) => (
              <TabTrigger key={tab.name} name={tab.name} href={tab.href} asChild>
                <BottomItem tab={tab} />
              </TabTrigger>
            ))}
          </BottomBar>
        </TabList>
      ) : null}
    </Tabs>
  );
}

// TabList in TabTrigger s "asChild" svojemu otroku podata lastnosti (ref, onPress, isFocused ...),
// zato jih spodnje komponente sprejmejo in posredujejo naprej.
type ViewRef = Ref<ComponentRef<typeof View>>;
type BarProps = { children?: ReactNode; ref?: ViewRef };
type ItemProps = TabTriggerSlotProps & { tab: Tab; ref?: ViewRef };

// --- Stranski meni (web) ---------------------------------------------------------------

function Sidebar({ role, children, ...rest }: BarProps & { role: ClubRole }) {
  const { club, memberships, profile } = useAuth();
  const insets = useSafeAreaInsets();
  const canSwitch = memberships.length > 1;

  return (
    <View {...rest} style={[styles.sidebar, { paddingTop: insets.top + spacing.xl }]}>
      <View style={styles.brand}>
        <Logo size={36} />
      </View>

      {/* izbrani klub; če je uporabnik v več klubih, klik odpre zaslon Več, kjer klub zamenja */}
      {club ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Zamenjaj klub: ${club.name}`}
          disabled={!canSwitch}
          onPress={() => router.navigate(`/${role}/more`)}
          style={styles.clubSwitch}
        >
          <View style={styles.flex}>
            <Text variant="overline" color={colors.heroMuted}>
              Zamenjaj klub
            </Text>
            <Text variant="bodyStrong" color={colors.onHero} numberOfLines={1}>
              {club.name}
            </Text>
          </View>
          {canSwitch ? <Icon name="swap-horizontal" size={18} color={colors.heroMuted} /> : null}
        </Pressable>
      ) : null}

      <View style={styles.sideItems}>{children}</View>

      <View style={styles.sideFooter}>
        <Avatar name={profile?.full_name || profile?.email || '?'} size={32} />
        <Text variant="caption" color={colors.heroMuted} numberOfLines={1} style={styles.flex}>
          {profile?.email}
        </Text>
      </View>
    </View>
  );
}

function SideItem({ tab, isFocused, ...props }: ItemProps) {
  return (
    <Pressable
      {...props}
      accessibilityRole="tab"
      aria-selected={!!isFocused}
      accessibilityLabel={tab.label}
      style={({ pressed }) => [
        styles.sideItem,
        // izbrani zavihek je limetin, pritisnjen rahlo osvetljen
        { backgroundColor: isFocused ? colors.accent : pressed ? 'rgba(255,255,255,0.08)' : 'transparent' },
      ]}
    >
      <Icon
        name={isFocused ? tab.iconActive : tab.icon}
        size={20}
        color={isFocused ? colors.onAccent : colors.onHero}
      />
      <Text variant="bodyStrong" color={isFocused ? colors.onAccent : colors.onHero} style={styles.flex}>
        {tab.label}
      </Text>
    </Pressable>
  );
}

// --- Zgornja vrstica (telefon) ---------------------------------------------------------
// Isti videz kot stranski meni: temno zelena podlaga, logotip in izbrani klub v svetlem okvirju.
// Klik na klub (če je uporabnik v več klubih) ali na sličico odpre zaslon Več (profil, izbira kluba).

function TopBar({ role }: { role: ClubRole }) {
  const { club, memberships, profile } = useAuth();
  const insets = useSafeAreaInsets();
  const canSwitch = memberships.length > 1;
  const openMore = () => router.navigate(`/${role}/more`);

  return (
    <View style={[styles.top, { paddingTop: insets.top + spacing.sm }]}>
      <Logo size={32} showName={false} />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Zamenjaj klub: ${club?.name ?? ''}`}
        disabled={!canSwitch}
        onPress={openMore}
        style={styles.topClub}
      >
        <Text variant="bodyStrong" color={colors.onHero} numberOfLines={1} style={styles.shrink}>
          {club?.name}
        </Text>
        {canSwitch ? <Icon name="swap-horizontal" size={16} color={colors.heroMuted} /> : null}
      </Pressable>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Profil in nastavitve"
        onPress={openMore}
        style={styles.topAvatar}
      >
        <Avatar name={profile?.full_name || profile?.email || '?'} size={34} />
      </Pressable>
    </View>
  );
}

// --- Zavihki spodaj (telefon) ----------------------------------------------------------

function BottomBar({ children, ...rest }: BarProps) {
  const insets = useSafeAreaInsets();
  return (
    // spodaj vsaj 12 px prostora, na telefonih z domačo vrstico (iPhone) pa toliko, kot je ta visoka
    <View {...rest} style={[styles.bottom, { paddingBottom: Math.max(insets.bottom, spacing.md) }]}>
      {children}
    </View>
  );
}

function BottomItem({ tab, isFocused, ...props }: ItemProps) {
  return (
    <Pressable
      {...props}
      accessibilityRole="tab"
      aria-selected={!!isFocused}
      accessibilityLabel={tab.label}
      style={styles.bottomItem}
    >
      {/* izbrani zavihek ima ikono v zeleni "tabletki" */}
      <View style={[styles.pill, isFocused ? styles.pillActive : null]}>
        <Icon
          name={isFocused ? tab.iconActive : tab.icon}
          size={22}
          color={isFocused ? colors.onPrimarySoft : colors.textMuted}
        />
      </View>
      <Text
        variant="caption"
        color={isFocused ? colors.text : colors.textMuted}
        style={isFocused ? styles.bold : null}
        numberOfLines={1}
        maxFontSizeMultiplier={1.3}
      >
        {tab.label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  shrink: { flexShrink: 1 },
  bold: { fontWeight: '700' },

  sidebar: {
    width: 264,
    backgroundColor: colors.hero,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xl,
    gap: spacing.lg,
  },
  brand: { paddingHorizontal: spacing.xs },
  clubSwitch: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    borderRadius: radii.md,
    padding: spacing.md,
    minHeight: MIN_TOUCH,
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  sideItems: { flex: 1, gap: spacing.xs },
  sideItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    borderRadius: radii.md,
    paddingHorizontal: spacing.md,
    minHeight: MIN_TOUCH + 4,
  },
  sideFooter: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },

  top: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.hero,
    paddingHorizontal: spacing.xl, // enak odmik kot vsebina zaslonov (Screen)
    paddingBottom: spacing.sm,
  },
  topClub: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    minHeight: MIN_TOUCH,
    borderRadius: radii.md,
    paddingHorizontal: spacing.md,
    backgroundColor: 'rgba(255,255,255,0.08)', // kot okvir "Zamenjaj klub" v stranskem meniju
  },
  topAvatar: { width: MIN_TOUCH, height: MIN_TOUCH, alignItems: 'center', justifyContent: 'center' },

  bottom: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
    paddingTop: spacing.sm,
  },
  // ikona (32) + razmik + napis (18) z rezervo, da napisi nikoli niso odrezani
  bottomItem: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 4, minHeight: MIN_TOUCH + 14 },
  // širina 56, a nikoli širša od zavihka (pri 320 px je zavihek ožji od 56)
  pill: {
    width: '100%',
    maxWidth: 56,
    height: 32,
    borderRadius: radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pillActive: { backgroundColor: colors.primarySoft },
});
