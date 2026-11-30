import React, { useState } from 'react'
import { Pressable, Text } from 'react-native'
import { YStack } from 'tamagui'
import { Popover } from '@tamagui/popover'
import { Ionicons } from '@expo/vector-icons'
import { useNavigation } from '@react-navigation/native'
import { useTraining } from '../training/TrainingContext'
import { useStrava } from '../strava/StravaContext'
import { useAccount } from '../account/AccountContext'
import { FONT_REGULAR, FONT_SEMIBOLD } from '../training/trainingUtils'
import { useTheme } from '../theme/ThemeContext'
import SettingsModal from './SettingsModal'
import InstallModal from '../pwa/InstallModal'
import PlansModal from './PlansModal'
import ReportBugModal from '../support/ReportBugModal'
import CalendarExportModal from '../calendar/CalendarExportModal'
import { calendarExportSupported } from '../calendar/icsExport'
import { useInstallPrompt } from '../pwa/installPrompt'

const itemStyle = { paddingVertical: 10, paddingHorizontal: 10 }

export default function TrainingHeaderMenu() {
  const { planRange, plans, activePlanId, selectPlan, startEditingPlan, startNewPlan } = useTraining()
  const navigation = useNavigation()
  const strava = useStrava()
  const account = useAccount()
  const t = useTheme()
  const itemText = { fontFamily: FONT_SEMIBOLD, fontSize: 14, color: t.text }
  const [open, setOpen] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [installOpen, setInstallOpen] = useState(false)
  const [plansOpen, setPlansOpen] = useState(false)
  const [bugOpen, setBugOpen] = useState(false)
  const [exportPlan, setExportPlan] = useState(null) // plan shown in the calendar export dialog
  const install = useInstallPrompt()

  // Use the browser's own install prompt when it offers one; otherwise show the steps
  const startInstall = async () => {
    if (!(await install.prompt())) setInstallOpen(true)
  }

  const choose = (action) => () => {
    setOpen(false)
    action()
  }

  return (
    <>
      <Popover open={open} onOpenChange={setOpen} placement="bottom-end">
        <Popover.Trigger asChild>
          <Pressable
            hitSlop={10}
            style={{ paddingHorizontal: 8, paddingVertical: 4 }}
            accessibilityLabel="Menu"
          >
            <Ionicons name="menu" size={24} color={t.text} />
          </Pressable>
        </Popover.Trigger>

        <Popover.Content
          borderWidth={1}
          borderColor={t.border}
          backgroundColor={t.surfaceSolid}
          borderRadius={t.radius.inner}
          padding="$2"
          elevate
        >
          <YStack minWidth={180}>
            <Pressable onPress={choose(() => setPlansOpen(true))} style={itemStyle}>
              <Text style={itemText}>My Plans</Text>
            </Pressable>

            {calendarExportSupported && (
              <Pressable
                disabled={!planRange}
                onPress={choose(() => setExportPlan(plans.find((p) => p.id === activePlanId)))}
                style={{ ...itemStyle, opacity: planRange ? 1 : 0.4 }}
              >
                <Text style={itemText}>Add to Calendar</Text>
              </Pressable>
            )}

            {strava.connected ? (
              <Pressable onPress={choose(strava.disconnect)} style={itemStyle}>
                <Text style={itemText}>Disconnect Strava</Text>
                {!!strava.athleteName && (
                  <Text style={{ fontFamily: FONT_REGULAR, fontSize: 12, color: t.subtle }}>{strava.athleteName}</Text>
                )}
              </Pressable>
            ) : (
              // Without keys, Connect goes to Settings where they're entered
            <Pressable onPress={choose(strava.hasKeys ? strava.connect : () => setSettingsOpen(true))} style={itemStyle}>
                <Text style={itemText}>Connect Strava</Text>
              </Pressable>
            )}

            <Pressable onPress={choose(() => setSettingsOpen(true))} style={itemStyle}>
              <Text style={itemText}>Settings</Text>
            </Pressable>

            <Pressable onPress={choose(() => setBugOpen(true))} style={itemStyle}>
              <Text style={itemText}>Report a Bug</Text>
            </Pressable>

            {install.available && (
              <Pressable onPress={choose(startInstall)} style={itemStyle}>
                <Text style={{ ...itemText, color: t.secondary }}>Install TriSync</Text>
              </Pressable>
            )}

            {account.enabled && (
              <Pressable onPress={choose(account.signOut)} style={{ ...itemStyle, borderTopWidth: 1, borderTopColor: t.border, marginTop: 4 }}>
                <Text style={itemText}>Sign Out</Text>
                <Text style={{ fontFamily: FONT_REGULAR, fontSize: 12, color: t.subtle }}>{account.user.email}</Text>
              </Pressable>
            )}
          </YStack>
        </Popover.Content>
      </Popover>

      <SettingsModal visible={settingsOpen} onClose={() => setSettingsOpen(false)} />
      <InstallModal visible={installOpen} onClose={() => setInstallOpen(false)} />
      <ReportBugModal visible={bugOpen} onClose={() => setBugOpen(false)} />
      <PlansModal
        visible={plansOpen}
        onClose={() => setPlansOpen(false)}
        onExportPlan={(plan) => {
          setPlansOpen(false)
          setExportPlan(plan)
        }}
        onEditPlan={(plan) => {
          // Editing works on the current plan, and the form lives on the Calendar tab
          setPlansOpen(false)
          selectPlan(plan.id)
          startEditingPlan()
          navigation.navigate('TrainingPlan')
        }}
        onNewPlan={() => {
          // The plan form lives on the Calendar tab
          setPlansOpen(false)
          startNewPlan()
          navigation.navigate('TrainingPlan')
        }}
      />
      <CalendarExportModal plan={exportPlan} onClose={() => setExportPlan(null)} />
    </>
  )
}