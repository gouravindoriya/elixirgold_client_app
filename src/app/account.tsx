import { Pressable, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { AccentColors, MaxContentWidth, Spacing } from '@/constants/theme';
import { useAuth } from '@/hooks/use-auth';
import { useTheme } from '@/hooks/use-theme';

export default function AccountScreen() {
  const theme = useTheme();
  const { session, signOut, isSubmitting } = useAuth();
  const userName = session?.user?.name || 'User';
  const userEmail = session?.user?.email || 'No email available';
  const storeName = session?.user?.storeName || 'Not available';
  const contactNumber = session?.user?.contactNumber || 'Not available';
  const storeAddress = session?.user?.storeAddress || 'Not available';
  const initials = userName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.headerContainer}>
           
          <ThemedText themeColor="textSecondary">
                  My Account
         </ThemedText>
          <View style={styles.avatarShell}>
            <ThemedText type="subtitle" style={styles.avatarText}>
              {initials || 'U'}
            </ThemedText>
          </View>
        </View>

        <View style={styles.content}>
          <ThemedView type="backgroundElement" style={styles.card}>
            <View style={styles.profileRow}>
              <View style={styles.profileCopy}>
                <ThemedText type="small" themeColor="textSecondary">
                  Name
                </ThemedText>
                <ThemedText type="subtitle" style={styles.profileValue}>
                  {userName}
                </ThemedText>
              </View>
            </View>

            <View style={styles.divider} />

            <View style={styles.detailRow}>
              <ThemedText type="small" themeColor="textSecondary">
                Email
              </ThemedText>
              <ThemedText type="smallBold" style={styles.detailValue}>
                {userEmail}
              </ThemedText>
            </View>

            <View style={styles.detailRow}>
              <ThemedText type="small" themeColor="textSecondary">
                Store name
              </ThemedText>
              <ThemedText type="smallBold" style={styles.detailValue}>
                {storeName}
              </ThemedText>
            </View>

            <View style={styles.detailRow}>
              <ThemedText type="small" themeColor="textSecondary">
                Contact number
              </ThemedText>
              <ThemedText type="smallBold" style={styles.detailValue}>
                {contactNumber}
              </ThemedText>
            </View>

            <View style={styles.detailRow}>
              <ThemedText type="small" themeColor="textSecondary">
                Address
              </ThemedText>
              <ThemedText type="smallBold" style={styles.detailValue}>
                {storeAddress}
              </ThemedText>
            </View>
          </ThemedView>

          <ThemedView type="backgroundElement" style={styles.card}>
           
           

            <Pressable
              onPress={signOut}
              disabled={isSubmitting}
              style={({ pressed }) => [
                styles.logoutButton,
                pressed && !isSubmitting && styles.logoutButtonPressed,
                isSubmitting && styles.logoutButtonDisabled,
              ]}>
              <ThemedText type="smallBold" style={styles.logoutText}>
                {isSubmitting ? 'Signing out' : 'Logout'}
              </ThemedText>
            </Pressable>
          </ThemedView>
        </View>
      </SafeAreaView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  safeArea: {
    flex: 1,
    alignItems: 'center',
    width: '100%',
  },
  headerContainer: {
    width: '100%',
    maxWidth: MaxContentWidth,
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.four,
    paddingBottom: Spacing.three,
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  headerCopy: {
    flex: 1,
    gap: Spacing.one,
    paddingRight: Spacing.three,
  },
  kicker: {
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  pageTitle: {
    color: '#ffffff',
  },
  avatarShell: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(242, 215, 146, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(242, 215, 146, 0.22)',
  },
  avatarText: {
    color: AccentColors.gold,
  },
  content: {
    flex: 1,
    width: '100%',
    maxWidth: MaxContentWidth,
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.two,
    gap: Spacing.three,
  },
  card: {
    borderRadius: 24,
    padding: Spacing.four,
    gap: Spacing.three,
  },
  profileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  profileCopy: {
    flex: 1,
    gap: Spacing.one,
  },
  profileValue: {
    color: '#ffffff',
    fontSize: 18,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.two,
  },
  detailValue: {
    color: '#ffffff',
    textAlign: 'right',
    flexShrink: 1,
  },
  sectionTitle: {
    color: '#ffffff',
  },
  helperText: {
    lineHeight: 20,
  },
  logoutButton: {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(242, 215, 146, 0.22)',
    backgroundColor: AccentColors.gold,
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.three,
    alignItems: 'center',
  },
  logoutButtonPressed: {
    opacity: 0.8,
  },
  logoutButtonDisabled: {
    opacity: 0.6,
  },
  logoutText: {
    color: '#111111',
  },
  divider: {
    height: 1,
    width: '100%',
    backgroundColor: 'rgba(255,255,255,0.08)',
    marginVertical: Spacing.one,
  },
});