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
import TabBar from './src/components/TabBar'
import { TrainingProvider, useTraining } from './src/training/TrainingContext'
import SplashOverlay from './src/components/SplashOverlay'
import UndoToast from './src/components/UndoToast'
import { AccountGate } from './src/account/AccountContext'
import { StravaProvider } from './src/strava/StravaContext'
import { FONT_MONO } from './src/training/trainingUtils'
import { ThemeProvider, AppBackground, useTheme } from './src/theme/ThemeContext'

const Tab = createBottomTabNavigator()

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
    // Page names read like a bike computer's screen label: small monospaced capitals
    headerTitleStyle: { fontFamily: FONT_MONO, fontSize: 14, letterSpacing: 1.2, textTransform: 'uppercase', color: t.text },
    headerLeft: () => <HeaderLogo />,
    headerRight: () => <TrainingHeaderMenu />,
    // Transparent scenes let the gradient (drawn by AppBackground) show through
    sceneStyle: { backgroundColor: 'transparent' },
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
      tabBar={(props) => <TabBar {...props} />}
      // New users land on the Calendar tab's "Set Up Your Race" form
      initialRouteName={planRange ? 'TodaysActivities' : 'TrainingPlan'}
    >
      <Tab.Screen
        name="TodaysActivities"
        component={TodaysActivitiesScreen}
        options={{
          headerTitle: "Today's Activities",
          tabBarLabel: 'Today',
        }}
      />
      <Tab.Screen
        name="TrainingPlan"
        component={TrainingCalendarScreen}
        options={{
          headerTitle: 'Training Plan',
          tabBarLabel: 'Calendar',
        }}
      />
    </Tab.Navigator>
  )
}