import React from 'react';
import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';

type FullWidthPriceCardProps = {
  title: string;
  value: string;
};

export function FullWidthPriceCard({ title, value }: FullWidthPriceCardProps) {
  return (
    <View style={styles.card}>
      <ThemedText type="smallBold" style={styles.title}>
          {title}
        </ThemedText>
      <ThemedText type="subtitle" style={styles.value}>
        {value}
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '100%',
    alignSelf: 'stretch',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: Spacing.three,
    borderWidth: 1,
    borderColor: '#5a4a2b',
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.three,
    backgroundColor: '#171717',
  },

  title: {
    color: '#d2b87f',
    letterSpacing: 0.3,
    textTransform: 'uppercase',
    fontSize: 14,
  },
  value: {
    fontSize: 14,
    lineHeight: 20,
    color: '#f2e2b5',
  },
});