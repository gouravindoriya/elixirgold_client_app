import { useEffect, useMemo, useRef } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import ViewShot, { captureRef } from 'react-native-view-shot';

import Carousel from '@/components/carousel';
import { CitySelector } from '@/components/city-selector';
import { FullWidthPriceCard } from '@/components/full-width-price-card';
import { Marquee } from '@/components/marquee';
import { PriceCard } from '@/components/price-card';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { useCities } from '@/hooks/use-cities';
import { useMetals } from '@/hooks/use-metals';
import { useRates } from '@/hooks/use-rates';
import { useShareCapture } from '@/hooks/use-share-capture';

export default function HomeScreen() {
  const { cities, selectedCityId, setSelectedCityId, loading, error: cityError } = useCities();
  const { registerCapture } = useShareCapture();
  const shareShotRef = useRef<any>(null);

  const selectedCity = useMemo(
    () => cities.find((city) => city._id === selectedCityId),
    [cities, selectedCityId]
  );

  const { rateCards, bcastRateCards, lastUpdated } = useRates(selectedCity);
  const { metals } = useMetals();
  const firstRateCards = rateCards.slice(0, 2);
  const remainingRateCards = rateCards.slice(2, 4);

  useEffect(() => {
    registerCapture(async () => {
      const node = shareShotRef.current;

      if (!node) {
        return null;
      }

      try {
        return await captureRef(node, {
          format: 'jpg',
          quality: 0.92,
          result: 'tmpfile',
        });
      } catch {
        return null;
      }
    });

    return () => registerCapture(null);
  }, [registerCapture]);

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}>
          {lastUpdated && (
            <View style={styles.lastUpdatedCard}>
              <ThemedText type="small" themeColor="textSecondary" style={styles.lastUpdated}>
                Last updated: {lastUpdated.toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit',
                  second: '2-digit',
                })}
              </ThemedText>
            </View>
          )}
          <ViewShot ref={shareShotRef} style={styles.shareShot} options={{ format: 'jpg', quality: 0.92 }}>
            <View style={styles.mainContent}>
              <View style={styles.bcastRow}>
                {bcastRateCards.map((card) => (
                  <PriceCard
                    key={card.title}
                    title={card.title}
                    value={card.value}
                    rawValue={card.rawValue}
                    style={styles.bcastCard}
                  />
                ))}
              </View>


              <View style={styles.cardsGrid}>
                {firstRateCards.map((card) => (
                  <PriceCard key={card.title} title={card.title} value={card.value} rawValue={card.rawValue} />
                ))}
              </View>

              <ThemedView type="backgroundElement" style={styles.section}>
                <CitySelector
                  cities={cities}
                  selectedCityId={selectedCityId}
                  onCityChange={setSelectedCityId}
                  loading={loading}
                  error={cityError}
                />
              </ThemedView>

              <View style={styles.cardsGrid}>
                {remainingRateCards.map((card) => (
                  <PriceCard key={card.title} title={card.title} value={card.value} rawValue={card.rawValue} />
                ))}
              </View>


               
                <View style={styles.metalList}>
                  {metals.map((metal) => (
                    <FullWidthPriceCard
                      key={metal._id}
                      title={metal.metal_name}
                      value={String(metal.metal_price)}
                    />
                  ))}
                </View>
              
            </View>
          </ViewShot>
          

          <Carousel />
        
          <Marquee />
        </ScrollView>
      </SafeAreaView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    height: '100%',
    flex:1,
    justifyContent: 'flex-start',
    flexDirection: 'row',
    backgroundColor: 'black',

  },
  safeArea: {
    flex: 1,
    paddingHorizontal: Spacing.three,

    alignSelf: 'center',
    width: '100%',
  
  },
  scrollView: {
    flex: 1,
    width: '100%',

  },
  scrollContent: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'flex-start',
    minHeight: '100%',
    paddingVertical: Spacing.two,
    //  
  },
  mainContent: {
    flexGrow: 1,
    width: '100%',
    alignItems: 'center',
    gap: Spacing.three,
  },
  shareShot: {
    width: '100%',
  },
  shareLinkCard: {
    width: '100%',
    alignSelf: 'stretch',
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.three,
    borderRadius: Spacing.two,
    gap: Spacing.one,
  },
  shareLinkLabel: {
    letterSpacing: 0.3,
    textTransform: 'uppercase',
  },
  shareLinkValue: {
    color: '#ffffff',
  },
  section: {
    gap: Spacing.three,
    alignSelf: 'stretch',
    width: '100%',
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.two,
    borderRadius: Spacing.two,
  },
  metalSection: {
    gap: Spacing.two,
    alignSelf: 'stretch',
    width: '100%',
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.two,
    borderRadius: Spacing.two,
  },
  sectionLabel: {
    color: '#f2d792',
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  cardsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignSelf: 'stretch',
    justifyContent: 'space-between',
    gap: Spacing.two,
  },
  metalList: {
    width: '100%',
    alignSelf: 'stretch',
    gap: Spacing.two,
    paddingBottom: Spacing.two,
  },
  lastUpdated: {


    lineHeight: 20,
    color: '#d2b87f',
    letterSpacing: 0.1,
    textTransform: 'uppercase',
    fontSize: 12,
    fontWeight: '600',
  },
  lastUpdatedCard: {
    alignSelf: 'stretch',
    alignItems: 'flex-start',
    marginBottom: Spacing.two,
    borderRadius: Spacing.three,
    borderWidth: 1,
    borderColor: '#5a4a2b',
    padding: Spacing.three,
    backgroundColor: '#171717',
    gap: Spacing.one,
    
  },
  bcastRow: {
    flexDirection: 'row',
    gap: Spacing.two,
    alignSelf: 'stretch',
    justifyContent: 'space-between',
  },
  bcastCard: {
    flex: 1,
    flexBasis: 0,
  },
});
