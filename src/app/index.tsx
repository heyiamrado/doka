import { Image } from 'expo-image';
import { StyleSheet, Text, View } from 'react-native';

import mascot from '@/assets/mascot/hello.svg';

export default function PlaceholderScreen() {
  return (
    <View style={styles.container}>
      <Image source={mascot} style={styles.mascot} contentFit="contain" />
      <Text style={styles.title}>TripWithDoka</Text>
      <Text style={styles.subtitle}>Hi, I’m Doka. Let’s plan a trip.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#F5F8FF',
  },
  mascot: {
    width: 200,
    height: 200,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#0F1B3D',
  },
  subtitle: {
    fontSize: 15,
    color: '#5B6B8C',
  },
});
