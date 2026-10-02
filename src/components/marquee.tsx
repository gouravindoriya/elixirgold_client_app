import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';

import { Spacing } from '@/constants/theme';

import { ThemedText } from './themed-text';

export function Marquee() {
  const marqueeTranslateX = useRef(new Animated.Value(0)).current;
  const [marqueeTrackWidth, setMarqueeTrackWidth] = useState(0);
  const message = 'welcome to GoldBerry';

  useEffect(() => {
    if (marqueeTrackWidth <= 0) {
      return;
    }

    marqueeTranslateX.setValue(0);
    const animation = Animated.loop(
      Animated.timing(marqueeTranslateX, {
        toValue: -(marqueeTrackWidth / 2),
        duration: 18000,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    );

    animation.start();

    return () => {
      animation.stop();
    };
  }, [marqueeTrackWidth, marqueeTranslateX]);

  return (
    <View style={styles.root}>
      <View style={styles.marqueeContainer}>
        <View pointerEvents="none" style={[styles.marqueeFade, styles.marqueeFadeLeft]} />
        <View pointerEvents="none" style={[styles.marqueeFade, styles.marqueeFadeRight]} />

        <Animated.View
          style={[styles.marqueeTrack, { transform: [{ translateX: marqueeTranslateX }] }]}
          onLayout={(event) => {
            setMarqueeTrackWidth(event.nativeEvent.layout.width);
          }}
        >
          {[0, 1].map((copyIndex) => (
            <View style={styles.marqueeGroup} key={copyIndex}>
              <View style={styles.marqueeItem}>
                <View style={[styles.marqueeDot, styles.marqueeDotPulse]} />
                <ThemedText style={styles.marqueePrimaryText} numberOfLines={1}>{message}</ThemedText>
              </View>
            </View>
          ))}
        </Animated.View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    // alignSelf: 'stretch',
  },

  marqueeContainer: {
    width: '100%',
    overflow: 'hidden',
    borderRadius: 8,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#3c321e',
    backgroundColor: '#060606',
    shadowColor: '#f5d993',
    shadowOpacity: 0.2,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 0 },
    elevation: 2,
    marginVertical: Spacing.three,
  },
  marqueeFade: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 32,
    zIndex: 10,
  },
  marqueeFadeLeft: {
    left: 0,
    backgroundColor: '#060606',
  },
  marqueeFadeRight: {
    right: 0,
    backgroundColor: '#060606',
  },
  marqueeTrack: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.one,
  },
  marqueeGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingRight: 16,
  },
  marqueeItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  marqueeItemWithPadding: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    paddingHorizontal: 8,
  },
  marqueeDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#d3b475',
  },
  marqueeDotPulse: {
    backgroundColor: '#f5d993',
  },
  marqueePrimaryText: {
    color: '#f5d993',
    fontSize: 9,
    letterSpacing: 1.1,
    textTransform: 'uppercase',
    fontWeight: 700,
  },

});
