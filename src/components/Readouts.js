import React from 'react'
import { Text } from 'react-native'
import { XStack, YStack } from 'tamagui'
import { useTheme } from '../theme/ThemeContext'
import { FONT_REGULAR, FONT_MONO } from '../training/trainingUtils'

// A row of data fields, like a bike computer's: a small label over a monospaced value.
// fields: [{ label, value, suffix?, accent? }]
export default function Readouts({ fields }) {
  const t = useTheme()
  return (
    <XStack gap={1} backgroundColor={t.border} borderWidth={1} borderColor={t.border} borderRadius={t.radius.inner} overflow="hidden">
      {fields.map((f) => (
        <YStack key={f.label} flex={1} minWidth={0} backgroundColor={t.surfaceRaised} padding={12} gap={4}>
          <Text style={{ fontFamily: FONT_REGULAR, fontSize: 11, color: t.subtle }}>{f.label}</Text>
          <Text numberOfLines={1} style={{ fontFamily: FONT_MONO, fontSize: 18, color: f.accent ? t.primary : t.text }}>
            {f.value}
            {!!f.suffix && <Text style={{ color: t.subtle }}>{f.suffix}</Text>}
          </Text>
        </YStack>
      ))}
    </XStack>
  )
}
