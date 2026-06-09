import * as Sharing from 'expo-sharing';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { Platform, Share, View } from 'react-native';
import ViewShot, { captureRef } from 'react-native-view-shot';

import { siteConfig } from '@/config/site-config';

type ShareCaptureFn = () => Promise<string | null>;

type ShareCaptureState = {
  registerCapture: (captureFn: ShareCaptureFn | null) => void;
  shareCurrentRates: () => Promise<void>;
  isSharing: boolean;
};

const ShareCaptureContext = createContext<ShareCaptureState | null>(null);

async function shareFallbackLink() {
  const message = `Watch live gold and silver rates on ${siteConfig.name} ${siteConfig.websiteUrl}`;

  if (Platform.OS === 'web' && typeof navigator !== 'undefined') {
    const nav = navigator as Navigator & {
      clipboard?: { writeText?: (text: string) => Promise<void> };
      share?: (data: ShareData) => Promise<void>;
    };

    if (nav.share) {
      await nav.share({
        title: siteConfig.name,
        text: message,
        url: siteConfig.websiteUrl,
      });
      return;
    }

    if (nav.clipboard?.writeText) {
      await nav.clipboard.writeText(siteConfig.websiteUrl);
      return;
    }
  }

  await Share.share({
    title: siteConfig.name,
    message,
  });
}

export function ShareCaptureProvider({ children }: { children: React.ReactNode }) {
  const [captureFn, setCaptureFn] = useState<ShareCaptureFn | null>(null);
  const [isSharing, setIsSharing] = useState(false);
  const rootShotRef = useRef<any>(null);

  const registerCapture = useCallback((nextCaptureFn: ShareCaptureFn | null) => {
    setCaptureFn(() => nextCaptureFn);
  }, []);

  // Auto-register a root capture that captures the provider's children
  useEffect(() => {
    const rootCapture: ShareCaptureFn = async () => {
      try {
        if (!rootShotRef.current) return null;
        const uri = await captureRef(rootShotRef.current, { format: 'jpg', quality: 0.9 });
        return uri;
      } catch (e) {
        return null;
      }
    };

    // Only set the root capture if no explicit capture is registered by children
    setCaptureFn((current) => current ?? rootCapture);

    // If a child later registers a capture, it will override this value.
  }, []);

  const shareCurrentRates = useCallback(async () => {
    setIsSharing(true);

    try {
      // Prefer capturing the full provider root (whole app) when available
      let screenshotUri: string | null = null;
      try {
        if (rootShotRef.current) {
          // captureRef is imported from react-native-view-shot
          screenshotUri = await captureRef(rootShotRef.current, { format: 'jpg', quality: 0.9 });
        }
      } catch (e) {
        screenshotUri = null;
      }

      // If root capture failed or isn't present, use any registered capture
      if (!screenshotUri && captureFn) {
        screenshotUri = await captureFn();
      }
      // If we have a screenshot, try to share it as an image file
      if (screenshotUri) {
        // 1) Prefer expo-sharing on native
        try {
          if (await Sharing.isAvailableAsync()) {
            await Sharing.shareAsync(screenshotUri, {
              dialogTitle: `${siteConfig.name} rates`,
              mimeType: 'image/jpeg',
            });
            return;
          }
        } catch (e) {
          // fall through to other strategies
        }

        // 2) On web, attempt navigator.share with File
        if (Platform.OS === 'web' && typeof navigator !== 'undefined') {
          try {
            const resp = await fetch(screenshotUri);
            const blob = await resp.blob();
            const fileName = `${siteConfig.name.replace(/\s+/g, '-')}-rates.jpg`;
            const file = new File([blob], fileName, { type: blob.type || 'image/jpeg' });

            const nav: any = navigator;
            if (nav.canShare && nav.canShare({ files: [file] })) {
              await nav.share({ files: [file], title: siteConfig.name, text: `Live rates on ${siteConfig.websiteUrl}` });
              return;
            }
          } catch (e) {
            // ignore and fall back
          }
        }

        // 3) Fallback: try native Share with url/message (may work on some platforms)
        try {
          await Share.share({
            title: siteConfig.name,
            message: `Live rates on ${siteConfig.websiteUrl}`,
            url: screenshotUri,
          } as any);
          return;
        } catch (e) {
          // ignore and fall back to link-only share
        }
      }

      await shareFallbackLink();
    } finally {
      setIsSharing(false);
    }
  }, [captureFn]);

  const value = useMemo<ShareCaptureState>(
    () => ({
      registerCapture,
      shareCurrentRates,
      isSharing,
    }),
    [registerCapture, shareCurrentRates, isSharing]
  );

  return (
    <ShareCaptureContext.Provider value={value}>
      <View style={{ flex: 1 }}>
        <ViewShot ref={rootShotRef} options={{ format: 'jpg', quality: 1.0 }} style={{ flex: 1 }}>
          {children}
        </ViewShot>
      </View>
    </ShareCaptureContext.Provider>
  );
}

export function useShareCapture() {
  const context = useContext(ShareCaptureContext);

  if (!context) {
    throw new Error('useShareCapture must be used within a ShareCaptureProvider');
  }

  return context;
}