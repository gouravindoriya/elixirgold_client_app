import { Image } from 'expo-image';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';

import { fetchCarouselImages } from '@/services/carousel-service';

interface CarouselProps {
  images?: string[];
  autoSlide?: boolean;
  interval?: number;
}

const Carousel = ({ images = [], autoSlide = true, interval = 2000 }: CarouselProps) => {
  const [current, setCurrent] = useState(0);
  const [fetchedImages, setFetchedImages] = useState<string[]>([]);
  const [loading, setLoading] = useState(images.length === 0);
  const [error, setError] = useState<string | null>(null);
  const scrollViewRef = useRef<ScrollView | null>(null);
  const { width } = useWindowDimensions();
  const resolvedImages = images.length > 0 ? images : fetchedImages;
  const slideWidth = useMemo(() => Math.max(width - 32, 0), [width]);
  const slideHeight = useMemo(() => Math.round(Math.min(slideWidth * 0.58, 260)), [slideWidth]);
  const hasMultipleSlides = resolvedImages.length > 1;

  useEffect(() => {
    if (images.length > 0) {
      setFetchedImages([]);
      setLoading(false);
      setError(null);
      return;
    }

    const controller = new AbortController();
    setLoading(true);

    fetchCarouselImages(controller.signal)
      .then((data) => {
        setFetchedImages(data);
        setError(null);
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === 'AbortError') {
          return;
        }

        setFetchedImages([]);
        setError(err instanceof Error ? err.message : 'Failed to load carousel');
      })
      .finally(() => {
        setLoading(false);
      });

    return () => controller.abort();
  }, [images]);

  // Next Slide
  const nextSlide = () => {
    if (!resolvedImages.length) return;
    setCurrent((prev) => {
      const nextIndex = (prev + 1) % resolvedImages.length;
      scrollViewRef.current?.scrollTo({ x: nextIndex * slideWidth, animated: true });
      return nextIndex;
    });
  };

  // Previous Slide
  const prevSlide = () => {
    if (!resolvedImages.length) return;
    setCurrent((prev) => {
      const nextIndex = prev === 0 ? resolvedImages.length - 1 : prev - 1;
      scrollViewRef.current?.scrollTo({ x: nextIndex * slideWidth, animated: true });
      return nextIndex;
    });
  };

  // Auto Slide
  useEffect(() => {
    if (!autoSlide || !hasMultipleSlides) return;

    const slideInterval = setInterval(nextSlide, interval);

    return () => clearInterval(slideInterval);
  }, [autoSlide, hasMultipleSlides, interval, resolvedImages.length]);

  useEffect(() => {
    if (current >= resolvedImages.length) {
      setCurrent(0);
    }
  }, [current, resolvedImages.length]);

  if (loading) {
    return (
      <View style={styles.emptyState}>
        <Text style={styles.emptyStateText}>Loading images...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.emptyState}>
        <Text style={styles.emptyStateText}>{error}</Text>
      </View>
    );
  }

  if (!resolvedImages.length) {
    return (
      <View style={styles.emptyState}>
        <Text style={styles.emptyStateText}>No images found</Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, { width: slideWidth, height: slideHeight }]}>
      <ScrollView
        ref={scrollViewRef}
        horizontal
        pagingEnabled
        bounces={false}
        showsHorizontalScrollIndicator={false}
        decelerationRate="fast"
        snapToInterval={slideWidth}
        snapToAlignment="start"
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        onMomentumScrollEnd={(event) => {
          const nextIndex = Math.round(event.nativeEvent.contentOffset.x / slideWidth);
          setCurrent(nextIndex);
        }}
      >
        {resolvedImages.map((img, index) => (
          <View key={`${img}-${index}`} style={[styles.slide, { width: slideWidth, height: slideHeight }]}>
            <View style={styles.imageFrame}>
              <Image source={img} style={styles.image} contentFit="fill" transition={200} />
            </View>
          </View>
        ))}
      </ScrollView>

      <View pointerEvents="none"  />

      {hasMultipleSlides ? (
        <>
          <View style={styles.controls} pointerEvents="box-none">
            <Pressable onPress={prevSlide} style={styles.controlButton} accessibilityRole="button" accessibilityLabel="Previous slide">
              <Text style={styles.controlIcon}>❮</Text>
            </Pressable>

            <Pressable onPress={nextSlide} style={styles.controlButton} accessibilityRole="button" accessibilityLabel="Next slide">
              <Text style={styles.controlIcon}>❯</Text>
            </Pressable>
          </View>

          <View style={styles.indicators}>
            {resolvedImages.map((_, index) => (
              <Pressable
                key={`indicator-${index}`}
                onPress={() => {
                  setCurrent(index);
                  scrollViewRef.current?.scrollTo({ x: index * slideWidth, animated: true });
                }}
                style={[styles.indicator, current === index && styles.indicatorActive]}
                accessibilityRole="button"
                accessibilityLabel={`Go to slide ${index + 1}`}
              />
            ))}
          </View>
        </>
      ) : null}
    </View>
  );
};

export default Carousel;

const styles = StyleSheet.create({
  container: {
    alignSelf: 'center',
    borderRadius: 14,
    overflow:'hidden',
    backgroundColor: '#101828',
    borderColor: '#c7a966',
    borderWidth: 1,
    borderCurve: 'continuous',
    width: '100%',
    height: 180,
    position: 'relative',
    
  },
  scrollContent: {
    alignItems: 'center',
  },
  scrollView: {
    borderRadius: 14,
    overflow: 'hidden',
    width: '100%',
  },
  slide: {
    borderRadius: 14,
    overflow: 'hidden',
    backgroundColor: '#101828',
  },
  imageFrame: {
    flex: 1,
    borderRadius: 14,
    overflow: 'hidden',

  },
  image: {
    width: '100%',
    height: '100%',
    borderRadius: 14,
    
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 10,
  },
  controlButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.35)',
  },
  controlIcon: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: '700',
  },
  indicators: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 14,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
  },
  indicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.45)',
  },
  indicatorActive: {
    width: 22,
    backgroundColor: '#ffffff',
  },
  emptyState: {
    width: '100%',
    height: 180,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#101828',
  },
  emptyStateText: {
    color: '#e5e7eb',
    fontSize: 16,
  },
});