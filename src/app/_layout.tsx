import { DarkTheme, ThemeProvider } from '@react-navigation/native';
import { Image } from 'expo-image';
import { StatusBar } from 'expo-status-bar';
import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AnimatedSplashOverlay } from '@/components/animated-icon';
import AppTabs from '@/components/app-tabs';
import AuthScreen from '@/components/auth-screen';
import { ThemedText } from '@/components/themed-text';
import { siteConfig } from '@/config/site-config';
import { AccentColors, MaxContentWidth, Spacing } from '@/constants/theme';
import { AuthProvider, useAuth } from '@/hooks/use-auth';
import { ShareCaptureProvider, useShareCapture } from '@/hooks/use-share-capture';
import { useTheme } from '@/hooks/use-theme';

function AppShell() {
  const theme = useTheme();
  const { session, isHydrating } = useAuth();
  const { shareCurrentRates, isSharing } = useShareCapture();

  if (isHydrating) {
    return (
      <ThemeProvider value={DarkTheme}>
        <StatusBar style="light" />
        <View style={styles.loadingScreen}>
          <View style={styles.loadingBrand}>
            
            <ThemedText type="subtitle" style={styles.loadingBrandText}>
              {siteConfig.name}
            </ThemedText>
          </View>
          <ActivityIndicator size="large" color={AccentColors.gold} />
          <ThemedText type="small" themeColor="textSecondary" style={styles.loadingText}>
            Loading secure session
          </ThemedText>
        </View>
      </ThemeProvider>
    );
  }

  if (!session) {
    return <AuthScreen />;
  }

  return (
    <ThemeProvider value={DarkTheme}>
      <StatusBar style="light" />
      <SafeAreaView edges={['top']} style={[styles.headerSafeArea, { backgroundColor: theme.background }]}>
        <View style={styles.headerContainer}>


           <View style={styles.brandLogoPlaceholder}>
               <Image source={require('@/assets/images/goldberry.png')} style={styles.brandLogo} />
            </View>
          <View style={styles.brandLink}>
            <ThemedText type="subtitle" style={styles.brandName}>
              {siteConfig.name}
            </ThemedText>
          </View>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Share app"
            disabled={isSharing}
            onPress={() => {
              void shareCurrentRates();
            }}
            style={styles.shareButton}
          >
            <Image source={require('@/assets/next.png')} alt="share" style={styles.shareImage} contentFit="contain" />
          </Pressable>
        </View>
      </SafeAreaView>

      {/* <AnimatedSplashOverlay /> */}
      <AppTabs />
    </ThemeProvider>
  );
}

export default function TabLayout() {
  return (
    <AuthProvider>
      <ShareCaptureProvider>
        <AppShell />
      </ShareCaptureProvider>
    </AuthProvider>
  );
}

const styles = StyleSheet.create({
  headerSafeArea: {
    backgroundColor: 'black',
   

  },
  headerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: Spacing.four,
    paddingHorizontal: Spacing.four,
    width: '100%',
    maxWidth: MaxContentWidth,
    justifyContent: 'space-between',
  },
  brandLink: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-start',
    gap: Spacing.four,
  },
  brandLogoPlaceholder:{
    width: 100,
    height: 40,
    backgroundColor: 'white',
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#c7a966',
    borderCurve: 'continuous',
     padding: 6,
  },
  brandLogo: {
    height: "100%",
    width: "100%",
   
   

  },
  brandName: {
    fontSize: 18,
    lineHeight: 22,
    color: AccentColors.gold,
    fontWeight: '600',
    letterSpacing: 0.5,
    marginBottom: 0,
    paddingBottom: 0,
    textAlignVertical: 'center',
  },
  
  loadingScreen: {
    flex: 1,
    backgroundColor: '#000000',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.two,
  },
  loadingBrand: {
    alignItems: 'center',
    gap: Spacing.two,
  },
  loadingLogo: {
    width: 120,
    height: 36,
  },
  loadingBrandText: {
    fontSize: 20,
    lineHeight: 24,
    color: AccentColors.gold,
  },
  loadingText: {
    textAlign: 'center',
  },
  shareButton: {
    marginLeft: Spacing.two,
    padding: Spacing.one,
    borderRadius: 999,
  },
  shareImage: {
    width: 28,
    height: 28,
    tintColor: AccentColors.gold,
  },
});
