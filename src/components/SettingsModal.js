import React, { useEffect, useState } from 'react'
import { Linking, Modal, Pressable, ScrollView, Text, TextInput, View } from 'react-native'
import { XStack, YStack } from 'tamagui'
import { Ionicons } from '@expo/vector-icons'

import { useAppearance, useTheme, GradientFill } from '../theme/ThemeContext'
import { Pill } from '../training/WorkoutRow'
import { useStrava } from '../strava/StravaContext'
import { backupSupported, exportBackup, importBackup } from '../backup/backup'
import { useAccount } from '../account/AccountContext'
import { FONT_REGULAR, FONT_SEMIBOLD, FONT_BOLD, FONT_MONO } from '../training/trainingUtils'

const MODES = [
  { id: 'dark', label: 'Dark' },
  { id: 'light', label: 'Light' },
  { id: 'gradient', label: 'Gradient' },
]

const WORKOUTS_BY = [
  { id: 'time', label: 'Time' },
  { id: 'distance', label: 'Distance' },
]

const UNITS = [
  { id: 'imperial', label: 'Imperial (miles, yards)' },
  { id: 'metric', label: 'Metric (km, metres)' },
]

function SectionLabel({ children }) {
  const t = useTheme()
  return (
    <Text style={{ fontFamily: FONT_MONO, fontSize: 11, letterSpacing: 0.8, color: t.subtle, textTransform: 'uppercase' }}>
      {children}
    </Text>
  )
}

function GradientSwatch({ gradient, selected, onPress }) {
  const t = useTheme()
  return (
    <Pressable onPress={onPress} style={{ alignItems: 'center', gap: 6, width: 72 }} accessibilityLabel={`${gradient.name} gradient`}>
      <View
        style={{
          width: 60,
          height: 60,
          borderRadius: 18,
          overflow: 'hidden',
          borderWidth: 2,
          borderColor: selected ? t.primary : t.border,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <GradientFill colors={gradient.colors} id={`swatch-${gradient.id}`} />
        {selected && <Ionicons name="checkmark" size={22} color={gradient.base === 'light' ? '#18181b' : '#ffffff'} />}
      </View>
      <Text style={{ fontFamily: FONT_SEMIBOLD, fontSize: 12, color: selected ? t.text : t.subtle }}>{gradient.name}</Text>
    </Pressable>
  )
}

const SYNC_STATUS = {
  synced: 'Everything is saved to your account.',
  saving: 'Saving changes to your account…',
  offline: 'Can\'t reach the server. Changes are kept on this device and sync when you\'re back online.',
}

function AccountSettings() {
  const t = useTheme()
  const account = useAccount()
  const [note, setNote] = useState('')
  const body = { fontFamily: FONT_REGULAR, fontSize: 12.5, lineHeight: 19, color: t.subtle }

  const runDelete = async () => {
    setNote('')
    const result = await account.deleteAccount()
    if (result?.error) setNote(result.error)
  }

  return (
    <YStack gap="$2.5">
      <SectionLabel>Account</SectionLabel>
      <Text style={body}>
        Signed in as <Text style={{ fontFamily: FONT_SEMIBOLD, color: t.text }}>{account.user.email}</Text>
      </Text>
      <Text style={{ ...body, color: account.status === 'offline' ? t.danger : t.subtle }}>{SYNC_STATUS[account.status]}</Text>
      <XStack gap="$2" flexWrap="wrap" alignItems="center">
        <Pill label="Sign out" onPress={account.signOut} />
        {account.status === 'offline' && <Pill label="Try again" onPress={account.syncNow} />}
        <Pill label="Delete account" variant="danger" onPress={runDelete} />
      </XStack>
      {!!note && <Text style={{ ...body, color: t.danger }}>{note}</Text>}
    </YStack>
  )
}

function StravaSettings() {
  const t = useTheme()
  const strava = useStrava()
  const account = useAccount()
  const [clientId, setClientId] = useState(strava.keys?.clientId || '')
  const [clientSecret, setClientSecret] = useState(strava.keys?.clientSecret || '')
  const [savedNote, setSavedNote] = useState('')

  useEffect(() => {
    setClientId(strava.keys?.clientId || '')
    setClientSecret(strava.keys?.clientSecret || '')
  }, [strava.keys])

  const inputStyle = {
    borderWidth: 1,
    borderColor: t.border,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: t.text,
    backgroundColor: t.surfaceRaised,
    fontFamily: FONT_REGULAR,
  }
  const body = { fontFamily: FONT_REGULAR, fontSize: 12.5, lineHeight: 19, color: t.subtle }
  const strong = { fontFamily: FONT_SEMIBOLD, color: t.text }
  const unchanged = clientId.trim() === (strava.keys?.clientId || '') && clientSecret.trim() === (strava.keys?.clientSecret || '')

  const save = async () => {
    await strava.saveKeys({ clientId, clientSecret })
    setSavedNote(clientId.trim() && clientSecret.trim() ? (account.enabled ? 'Keys saved to your account.' : 'Keys saved on this device.') : 'Keys removed.')
  }

  return (
    <YStack gap="$2.5">
      <SectionLabel>Strava</SectionLabel>

      {strava.connected ? (
        <XStack gap="$2" alignItems="center" flexWrap="wrap">
          <Text style={{ ...body, flexShrink: 1 }}>
            Connected{strava.athleteName ? <> as <Text style={strong}>{strava.athleteName}</Text></> : null}
          </Text>
          <Pill label="Disconnect" onPress={strava.disconnect} />
        </XStack>
      ) : (
        <Text style={body}>
          TriSync connects to Strava through your own free Strava API app.{' '}
          {account.enabled
            ? 'Your keys are saved to your TriSync account; connect Strava once on each device.'
            : 'Your keys and data stay on this device.'}
        </Text>
      )}

      <Text style={{ ...body, ...strong }}>Set up Strava (once)</Text>
      <Text style={body}>
        1. Open <Text style={strong}>strava.com/settings/api</Text> and create an app. Any name works (e.g. TriSync);
        set Category to Training and Website to <Text style={strong}>https://{strava.callbackDomain}</Text>.{'\n'}
        2. Set its <Text style={strong}>Authorization Callback Domain</Text> to <Text style={strong}>{strava.callbackDomain}</Text>:
        just the name, with no https:// and nothing after it.{'\n'}
        3. Copy its <Text style={strong}>Client ID</Text> and <Text style={strong}>Client Secret</Text> into the boxes below
        and tap Save keys.{'\n'}
        4. Tap <Text style={strong}>Connect Strava</Text>, sign in, and leave both permission boxes ticked (view
        your activities, and upload and edit them) so TriSync can update them.
      </Text>

      <Text style={{ ...body, ...strong }}>Already have a Strava API app?</Text>
      <Text style={body}>
        If connecting fails with a redirect or "invalid" error, open <Text style={strong}>strava.com/settings/api</Text>,
        tap <Text style={strong}>Edit</Text>, change the Authorization Callback Domain to{' '}
        <Text style={strong}>{strava.callbackDomain}</Text> and tap Update. Your Client ID and Secret stay the same.
        {' '}Then tap Connect Strava again. The connection is kept per device, so connect once on each phone,
        computer or browser you use.
      </Text>

      <XStack>
        <Pill label="Open Strava API settings" icon="open-outline" onPress={() => Linking.openURL('https://www.strava.com/settings/api')} />
      </XStack>

      <Text style={body}>
        <Text style={strong}>Daily sync cap:</Text> Strava limits each API app to about 1,000 requests a day
        (100 every 15 minutes), reset at midnight UTC. A sync uses about 3, so that's roughly 300 syncs a day.
        Your app's exact limits are shown on strava.com/settings/api.
      </Text>

      <TextInput
        style={inputStyle}
        placeholder="Client ID"
        placeholderTextColor={t.subtle}
        value={clientId}
        onChangeText={(v) => { setClientId(v); setSavedNote('') }}
        keyboardType="number-pad"
        autoCapitalize="none"
        autoCorrect={false}
      />
      <TextInput
        style={inputStyle}
        placeholder="Client Secret"
        placeholderTextColor={t.subtle}
        value={clientSecret}
        onChangeText={(v) => { setClientSecret(v); setSavedNote('') }}
        secureTextEntry
        autoCapitalize="none"
        autoCorrect={false}
      />

      <XStack gap="$2" flexWrap="wrap" alignItems="center">
        {!unchanged && <Pill label="Save keys" variant="primary" onPress={save} />}
        {unchanged && strava.hasKeys && !strava.connected && (
          <Pill label="Connect Strava" variant="primary" onPress={strava.connect} />
        )}
        {!!savedNote && <Text style={body}>{savedNote}</Text>}
      </XStack>
    </YStack>
  )
}

function BackupSettings() {
  const t = useTheme()
  const account = useAccount()
  const [note, setNote] = useState('')
  const body = { fontFamily: FONT_REGULAR, fontSize: 12.5, lineHeight: 19, color: t.subtle }

  const runImport = async () => {
    setNote('')
    const result = await importBackup()
    if (result.error) setNote(result.error)
  }

  return (
    <YStack gap="$2.5">
      <SectionLabel>Backup</SectionLabel>
      <Text style={body}>
        {account.enabled
          ? 'Your account already keeps everything in sync. A backup file is an extra copy you keep yourself. Importing one replaces your account\'s plans, workouts and settings on every device. After importing, reconnect Strava.'
          : 'Everything is saved only in this browser, so clearing site data, private browsing or a home-screen install on iPhone can start you from scratch. Export a backup file to keep your plan, workouts and settings (including your Strava API keys), and import it on any device. After importing, reconnect Strava.'}
      </Text>
      <XStack gap="$2" flexWrap="wrap" alignItems="center">
        <Pill label="Export backup" variant="primary" onPress={() => exportBackup().catch((e) => setNote(e.message))} />
        <Pill label="Import backup" onPress={runImport} />
      </XStack>
      {!!note && <Text style={{ ...body, color: t.danger }}>{note}</Text>}
    </YStack>
  )
}

export default function SettingsModal({ visible, onClose }) {
  const t = useTheme()
  const { appearance, setAppearance, gradients } = useAppearance()
  const account = useAccount()

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={{ flex: 1, backgroundColor: t.overlay, alignItems: 'center', justifyContent: 'center', padding: 16 }} onPress={onClose}>
        {/* Inner Pressable swallows taps so only the backdrop closes the dialog */}
        <Pressable onPress={() => {}} style={{ width: '100%', maxWidth: 420, maxHeight: '90%' }}>
          {/* maxHeight + flexShrink keep the dialog on screen; the ScrollView takes the overflow */}
          <YStack backgroundColor={t.surfaceSolid} borderColor={t.border} borderWidth={1} borderRadius={t.radius.card} overflow="hidden" maxHeight="100%" flexShrink={1}>
            <ScrollView style={{ flexShrink: 1 }} contentContainerStyle={{ padding: 20, gap: 20 }}>
              <XStack justifyContent="space-between" alignItems="center" width="100%">
                <Text style={{ fontFamily: FONT_BOLD, fontSize: 18, color: t.text }}>Settings</Text>
                <Pressable onPress={onClose} hitSlop={10} accessibilityLabel="Close settings">
                  <Ionicons name="close" size={22} color={t.subtle} />
                </Pressable>
              </XStack>

              <YStack gap="$2.5">
                <SectionLabel>Appearance</SectionLabel>
                <XStack gap="$2" flexWrap="wrap">
                  {MODES.map((mode) => (
                    <Pill
                      key={mode.id}
                      label={mode.label}
                      active={appearance.mode === mode.id}
                      onPress={() => setAppearance({ mode: mode.id })}
                    />
                  ))}
                </XStack>
              </YStack>

              {appearance.mode === 'gradient' && (
                <YStack gap="$2.5">
                  <SectionLabel>Gradient</SectionLabel>
                  {/* Grouped from darkest to lightest */}
                  {[['dark', 'Dark'], ['mid', 'In between'], ['light', 'Light']].map(([base, label]) => (
                    <YStack key={base} gap="$2">
                      <Text style={{ fontFamily: FONT_REGULAR, fontSize: 12, color: t.subtle }}>{label}</Text>
                      <XStack gap="$2" flexWrap="wrap" rowGap="$3">
                        {gradients.filter((g) => g.base === base).map((gradient) => (
                          <GradientSwatch
                            key={gradient.id}
                            gradient={gradient}
                            selected={appearance.gradientId === gradient.id}
                            onPress={() => setAppearance({ gradientId: gradient.id })}
                          />
                        ))}
                      </XStack>
                    </YStack>
                  ))}
                  <Text style={{ fontFamily: FONT_REGULAR, fontSize: 12.5, lineHeight: 18, color: t.subtle }}>
                    Your Strava graphic keeps its dark look whatever theme you pick.
                  </Text>
                </YStack>
              )}

              <YStack gap="$2.5">
                <SectionLabel>Units</SectionLabel>
                <XStack gap="$2" flexWrap="wrap">
                  {UNITS.map((u) => (
                    <Pill key={u.id} label={u.label} active={appearance.units === u.id} onPress={() => setAppearance({ units: u.id })} />
                  ))}
                </XStack>
                <Text style={{ fontFamily: FONT_REGULAR, fontSize: 12.5, lineHeight: 18, color: t.subtle }}>
                  Timed workouts show an estimated distance, based on typical paces for their intensity.
                  Swims set in metres are converted to yards in imperial.
                </Text>
              </YStack>

              <YStack gap="$2.5">
                <SectionLabel>Workouts by</SectionLabel>
                <XStack gap="$2" flexWrap="wrap">
                  {WORKOUTS_BY.map((w) => (
                    <Pill key={w.id} label={w.label} active={(appearance.workoutsBy || 'time') === w.id} onPress={() => setAppearance({ workoutsBy: w.id })} />
                  ))}
                </XStack>
                <Text style={{ fontFamily: FONT_REGULAR, fontSize: 12.5, lineHeight: 18, color: t.subtle }}>
                  Plans are written by time. Distance shows each ride and run as a distance instead, and turns
                  timed intervals into distances at typical speeds for their heart-rate zone (Z1 to Z5).
                  Recoveries, rests and efforts under 2 minutes stay timed. Swims are already set by distance.
                  The distances are estimates, so ride or run at the effort the workout asks for.
                </Text>
              </YStack>

              <StravaSettings />

              {account.enabled && <AccountSettings />}

              {backupSupported && <BackupSettings />}
            </ScrollView>
          </YStack>
        </Pressable>
      </Pressable>
    </Modal>
  )
}
