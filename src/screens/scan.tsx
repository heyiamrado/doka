import { CameraView, useCameraPermissions, type BarcodeScanningResult } from 'expo-camera';
import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { useRef } from 'react';
import { Linking, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { cleanCode, codeLength } from '@/features/planning';
import { Button, EmptyState, IconButton, Screen, Text, radius, space } from '@/ui';

const codeIn = (data: string) => cleanCode(data.split('/join/').at(-1) ?? '');

const frame = 240;

export function Scan() {
  const [permission, ask] = useCameraPermissions();
  const isDone = useRef(false);

  const found = ({ data }: BarcodeScanningResult) => {
    const code = codeIn(data);
    if (isDone.current || code.length !== codeLength) return;
    isDone.current = true;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    router.replace(`/join/${code}`);
  };

  if (!permission) return null;

  if (!permission.granted) {
    return (
      <Screen>
        <EmptyState
          title="Scan a trip QR code"
          message="Doka needs the camera to read the code a friend shows you."
          pose="explore"
        >
          {permission.canAskAgain ? (
            <Button title="Allow camera" onPress={ask} />
          ) : (
            <Button title="Open Settings" onPress={() => Linking.openSettings()} />
          )}
          <Button title="Type the code instead" variant="ghost" onPress={() => router.back()} />
        </EmptyState>
      </Screen>
    );
  }

  return (
    <View style={styles.screen}>
      <CameraView
        style={StyleSheet.absoluteFill}
        facing="back"
        barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
        onBarcodeScanned={found}
      />
      <SafeAreaView style={styles.overlay} pointerEvents="box-none">
        <View style={styles.top}>
          <View style={styles.close}>
            <IconButton
              icon={{ ios: 'xmark', android: 'close' }}
              label="Close"
              onPress={() => router.back()}
            />
          </View>
        </View>
        <View style={styles.middle} pointerEvents="none">
          <View style={styles.frame} />
          <Text variant="headline" style={styles.hint}>
            Point at the trip’s QR code
          </Text>
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#000000',
  },
  overlay: {
    flex: 1,
  },
  top: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    padding: space.md,
  },
  close: {
    borderRadius: radius.pill,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
  },
  middle: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: space.lg,
    paddingBottom: space.xxxl,
  },
  frame: {
    width: frame,
    height: frame,
    borderRadius: radius.xl,
    borderCurve: 'continuous',
    borderWidth: 4,
    borderColor: '#FFFFFF',
  },
  hint: {
    color: '#FFFFFF',
    textShadowColor: 'rgba(0, 0, 0, 0.6)',
    textShadowRadius: 6,
  },
});
