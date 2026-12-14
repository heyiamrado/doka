import { addDays } from 'date-fns';
import { router } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import Animated, { FadeInLeft, FadeInRight } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useProfile } from '@/features/auth';
import { useCreateTrip } from '@/features/planning';
import { dayCount, toIso } from '@/lib/dates';
import { parseMoney } from '@/domain/money';
import { Button, Doka, ProgressBar, Text, space, useTheme, type DokaPose } from '@/ui';

import { From, Money, Review, When, Where, Who, startOf, useHere, type Draft } from './steps';

const steps: { title: string; subtitle: string; pose: DokaPose }[] = [
  { title: 'Where to?', subtitle: 'Pick a city or type your own.', pose: 'explore' },
  { title: 'Starting from?', subtitle: 'Where you set off: here, a city or a spot on the map.', pose: 'run' },
  { title: 'When are you going?', subtitle: 'Doka will make a page for every day.', pose: 'hello' },
  { title: 'Money matters', subtitle: 'Choose the currency you’ll spend in.', pose: 'mark' },
  { title: 'Who’s coming?', subtitle: 'Add friends now or invite them later.', pose: 'cheer' },
  { title: 'Looks good?', subtitle: 'Give your trip a name and you’re set.', pose: 'run' },
];

const cityOf = (destination: string) => destination.split(',')[0]?.trim() || destination.trim();

export function NewTrip() {
  const { colors } = useTheme();
  const home = useProfile().data?.homeCurrency ?? 'USD';
  const create = useCreateTrip();
  const here = useHere();
  const [step, setStep] = useState(0);
  const [isForward, setForward] = useState(true);
  const [draft, setDraft] = useState<Draft>(() => {
    const start = addDays(new Date(), 14);
    return {
      destination: '',
      currency: home,
      start,
      end: addDays(start, 4),
      budget: '',
      guests: [],
      name: '',
      from: '',
      isHere: true,
    };
  });
  const change = (changes: Partial<Draft>) => setDraft((current) => ({ ...current, ...changes }));
  const days = dayCount(toIso(draft.start), toIso(draft.end));
  const budget = parseMoney(draft.budget, draft.currency);

  const isValid = [
    draft.destination.trim().length > 0,
    true,
    days >= 1 && days <= 90,
    draft.budget === '' || budget !== undefined,
    true,
    draft.name.trim().length > 0,
  ][step];

  const goTo = (next: number) => {
    setForward(next > step);
    if (next === 4 && !draft.name) change({ name: `Trip to ${cityOf(draft.destination)}` });
    setStep(next);
  };

  const save = () =>
    create.mutate(
      {
        name: draft.name.trim(),
        destination: draft.destination.trim(),
        startDate: toIso(draft.start),
        endDate: toIso(draft.end),
        currency: draft.currency,
        budget,
        origin: startOf(draft, here),
        guests: draft.guests,
      },
      { onSuccess: (trip) => router.replace(`/trip/${trip.id}/plan`) },
    );

  const { title, subtitle, pose } = steps[step] ?? steps[0]!;
  const Entering = isForward ? FadeInRight : FadeInLeft;
  const isLast = step === steps.length - 1;

  return (
    <KeyboardAvoidingView
      style={[styles.screen, { backgroundColor: colors.bg }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 64 : 0}
    >
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <ProgressBar ratio={(step + 1) / steps.length} label={`Step ${step + 1} of ${steps.length}`} steady />
        <View style={styles.hero}>
          <Doka pose={pose} size={96} hasPack={pose === 'run'} />
          <View style={styles.heading}>
            <Text variant="title" accessibilityRole="header">
              {title}
            </Text>
            <Text variant="callout" tone="muted">
              {subtitle}
            </Text>
          </View>
        </View>
        <Animated.View key={step} entering={Entering.duration(220)} style={styles.step}>
          {step === 0 ? <Where draft={draft} change={change} /> : null}
          {step === 1 ? <From draft={draft} change={change} /> : null}
          {step === 2 ? <When draft={draft} change={change} /> : null}
          {step === 3 ? <Money draft={draft} change={change} /> : null}
          {step === 4 ? <Who draft={draft} change={change} /> : null}
          {step === 5 ? <Review draft={draft} change={change} goTo={goTo} /> : null}
        </Animated.View>
        {create.isError ? <Text tone="danger">Couldn’t create the trip. Please try again.</Text> : null}
      </ScrollView>
      <SafeAreaView edges={['bottom']} style={[styles.footer, { borderColor: colors.fill }]}>
        {step > 0 ? (
          <Button title="Back" variant="ghost" onPress={() => goTo(step - 1)} style={styles.back} />
        ) : null}
        <Button
          title={isLast ? 'Create trip' : 'Next'}
          size="lg"
          disabled={!isValid}
          loading={create.isPending}
          onPress={isLast ? save : () => goTo(step + 1)}
          style={styles.next}
        />
      </SafeAreaView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  content: {
    padding: space.lg,
    gap: space.xl,
  },
  hero: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
  },
  heading: {
    flex: 1,
    gap: space.xs,
  },
  step: {
    gap: space.lg,
  },
  footer: {
    flexDirection: 'row',
    gap: space.sm,
    paddingHorizontal: space.lg,
    paddingTop: space.md,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  back: {
    flex: 1,
  },
  next: {
    flex: 2,
  },
});
