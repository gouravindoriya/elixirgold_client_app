import React, { useEffect, useRef, useState } from 'react';
import { Animated, StyleProp, StyleSheet, ViewStyle } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';

type PriceCardProps = {
  title: string;
  value: string;
  rawValue: number | null;
  style?: StyleProp<ViewStyle>;
};

export function PriceCard({ title, value, rawValue, style }: PriceCardProps) {
  const [flash, setFlash] = useState<'up' | 'down' | null>(null);
  const prevValueRef = useRef<number | null>(rawValue);
  const opacity = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (rawValue === null || prevValueRef.current === null) {
      prevValueRef.current = rawValue;
      return;
    }

    if (rawValue !== prevValueRef.current) {
      const direction = rawValue > prevValueRef.current ? 'up' : 'down';
      setFlash(direction);

      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 0.5,
          duration: 120,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 1,
          duration: 280,
          useNativeDriver: true,
        }),
      ]).start();

      prevValueRef.current = rawValue;
      const timer = setTimeout(() => setFlash(null), 700);
      return () => clearTimeout(timer);
    }
  }, [rawValue, opacity]);

  return (
    <Animated.View
      style={[
        styles.card,
        flash === 'up' && styles.cardUp,
        flash === 'down' && styles.cardDown,
        style,
        { opacity },
      ]}>
      <ThemedText type="smallBold" style={styles.title}>
        {title}
      </ThemedText>
      <ThemedText type="subtitle" style={[styles.value, flash === 'up' && styles.up, flash === 'down' && styles.down]}>
        {value}
      </ThemedText>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexBasis: '48%',
    borderRadius: Spacing.three,
    borderWidth: 1,
    borderColor: '#5a4a2b',
    padding: Spacing.three,
    backgroundColor: '#171717',
    gap: Spacing.one,
  },
  cardUp: {
    borderColor: '#1f9d55',
    backgroundColor: '#13281d',
  },
  cardDown: {
    borderColor: '#c43636',
    backgroundColor: '#1d0f0f',
  },
  title: {
    color: '#d2b87f',
    letterSpacing: 0.3,
    textTransform: 'uppercase',
    fontSize: 12,
  },
  value: {
    fontSize: 14,
    lineHeight: 16,
    color: '#f2e2b5',
  },
  up: {
    color: '#58d68d',
  },
  down: {
    color: '#ff7b7b',
  },
});
