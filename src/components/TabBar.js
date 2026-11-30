import React from 'react'
import { Pressable, Text, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { useTheme } from '../theme/ThemeContext'
import { FONT_MONO } from '../training/trainingUtils'

// The bottom bar: two text tabs in monospaced capitals, the active one marked by a line
// along its top edge. Drawn by hand (react-navigation's `tabBar` prop) so it sizes itself
// around the label and keeps clear of the iPhone home indicator.
export default function TabBar({ state, descriptors, navigation }) {
  const t = useTheme()
  const insets = useSafeAreaInsets()
  return (
    <View
      style={{
        flexDirection: 'row',
        backgroundColor: t.tabBar,
        borderTopWidth: 1,
        borderTopColor: t.border,
        paddingBottom: insets.bottom,
        ...(t.gradient ? { backdropFilter: 'blur(18px)' } : null),
      }}
    >
      {state.routes.map((route, index) => {
        const focused = state.index === index
        const label = descriptors[route.key].options.tabBarLabel ?? route.name
        const onPress = () => {
          const event = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true })
          if (!focused && !event.defaultPrevented) navigation.navigate(route.name, route.params)
        }
        return (
          <Pressable
            key={route.key}
            onPress={onPress}
            accessibilityRole="tab"
            accessibilityState={{ selected: focused }}
            style={({ pressed }) => ({ flex: 1, height: 56, alignItems: 'center', justifyContent: 'center', opacity: pressed ? 0.7 : 1 })}
          >
            <View
              style={{ position: 'absolute', top: -1, left: '25%', right: '25%', height: 2, backgroundColor: focused ? t.primary : 'transparent' }}
            />
            <Text style={{ fontFamily: FONT_MONO, fontSize: 12.5, letterSpacing: 1, textTransform: 'uppercase', color: focused ? t.primary : t.subtle }}>
              {label}
            </Text>
          </Pressable>
        )
      })}
    </View>
  )
}
