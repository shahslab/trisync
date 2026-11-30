import React, { useMemo } from 'react'
import { TamaguiProvider, Theme } from 'tamagui'
import tamaguiConfig from './tamagui.config'

import { Platform, View } from 'react-native'
import { DarkTheme, DefaultTheme, NavigationContainer } from '@react-navigation/native'

import { createBottomTabNavigator } from '@react-navigation/bottom-tabs'

import { useFonts } from 'expo-font'
import { IBMPlexSans_400Regular, IBMPlexSans_500Medium, IBMPlexSans_600SemiBold, IBMPlexSans_700Bold } from '@expo-google-fonts/ibm-plex-sans'
import { IBMPlexMono_600SemiBold } from '@expo-google-fonts/ibm-plex-mono'

import TrainingCalendarScreen from './src/screens/TrainingCalendarScreen'
import TodaysActivitiesScreen from './src/screens/TodaysActivitiesScreen'
import TrainingHeaderMenu from './src/components/TrainingHeaderMenu'
import HeaderLogo from './src/components/HeaderLogo'
import { TrainingProvider, useTraining } from './src/training/TrainingContext'
import SplashOverlay from './src/components/SplashOverlay'
import UndoToast from './src/components/UndoToast'
import { AccountGate } from './src/account/AccountContext'
import { StravaProvider } from './src/strava/StravaContext'
import { FONT_BOLD, FONT_SEMIBOLD } from './src/training/trainingUtils'
import { ThemeProvider, AppBackground, useTheme } from './src/theme/ThemeContext'

const Tab = createBottomTabNavigator()

// Tabs are words, with a short line above the active one instead of an icon
const TabLine = ({ focused, color }) => (
  <View style={{ width: 22, height: 2, borderRadius: 1, backgroundColor: focused ? color : 'transparent' }} />
)

export default function App() {
  return (
    <ThemeProvider>
      <AppShell />
    </ThemeProvider>
  )
}

function AppShell() {
  const t = useTheme()
  const [fontsLoaded] = useFonts({
    IBMPlexSans_400Regular,
    IBMPlexSans_500Medium,
    IBMPlexSans_600SemiBold,
    IBMPlexSans_700Bold,
    IBMPlexMono_600SemiBold,
  })

  const screenOptions = useMemo(() => ({
    headerStyle: { backgroundColor: t.header },
    headerShadowVisible: false,
    headerTintColor: t.text,
    headerTitleStyle: { fontFamily: FONT_BOLD, color: t.text },
    headerLeft: () => <HeaderLogo />,
    headerRight: () => <TrainingHeaderMenu />,
    // Transparent scenes let the gradient (drawn by AppBackground) show through
    sceneStyle: { backgroundColor: 'transparent' },
    tabBarStyle: {
      backgroundColor: t.tabBar,
      borderTopColor: t.border,
      borderTopWidth: 1,
      height: 62,
      paddingBottom: 10,
      paddingTop: 10,
      ...(t.gradient ? { backdropFilter: 'blur(18px)' } : null),
    },
    tabBarActiveTintColor: t.primary,
    tabBarInactiveTintColor: t.subtle,
    tabBarLabelStyle: { fontFamily: FONT_SEMIBOLD, fontSize: 13 },
    // The icon slot only holds the short active line, so keep it small
    tabBarIconStyle: { flex: 0, height: 6, marginBottom: 6 },
  }), [t])

  const navigationTheme = useMemo(() => {
    const base = t.isDark ? DarkTheme : DefaultTheme
    return {
      ...base,
      colors: { ...base.colors, background: 'transparent', card: t.tabBar, border: t.border, text: t.text, primary: t.primary },
    }
  }, [t])

  return (
    <View style={{ flex: 1, backgroundColor: t.bgSolid }}>
      {fontsLoaded && (
        <TamaguiProvider config={tamaguiConfig} defaultTheme="dark">
          <Theme name={t.isDark ? 'dark' : 'light'}>
            {/* Shows the sign-in screen until there's an account; remounts what's below
                when the account's data arrives from another device */}
            <AccountGate>
            <StravaProvider>
              <TrainingProvider>
                <View style={{ flex: 1, ...(Platform.OS === 'web' ? { height: '100vh' } : null) }}>
                  <AppBackground>
                    <NavigationContainer
                      documentTitle={{ formatter: (options, route) => `${options?.headerTitle ?? route?.name} · TriSync` }}
                      theme={navigationTheme}
                    >
                      <MainTabs screenOptions={screenOptions} />
                    </NavigationContainer>
                  </AppBackground>
                  <UndoToast />
                </View>
              </TrainingProvider>
            </StravaProvider>
            </AccountGate>
          </Theme>
        </TamaguiProvider>
      )}
      <SplashOverlay ready={fontsLoaded} />
    </View>
  )
}

// Rendered inside TrainingProvider, which only mounts once saved data has loaded,
// so planRange is final here when the navigator picks its first tab
function MainTabs({ screenOptions }) {
  const { planRange } = useTraining()
  return (
    <Tab.Navigator
      screenOptions={screenOptions}
      // New users land on the Calendar tab's "Set Up Your Race" form
      initialRouteName={planRange ? 'TodaysActivities' : 'TrainingPlan'}
    >
      <Tab.Screen
        name="TodaysActivities"
        component={TodaysActivitiesScreen}
        options={{
          headerTitle: "Today's Activities",
          tabBarLabel: 'Today',
          tabBarIcon: TabLine,
        }}
      />
      <Tab.Screen
        name="TrainingPlan"
        component={TrainingCalendarScreen}
        options={{
          headerTitle: 'Training Plan',
          tabBarLabel: 'Calendar',
          tabBarIcon: TabLine,
        }}
      />
    </Tab.Navigator>
  )
}