import { bhajanProfiles, concernLabels, soundProfiles } from '../data/profiles';
import type { BhajanProfile, IntakeForm, SoundProfile } from '../types';

export interface RecommendationResult {
  profile: SoundProfile;
  bhajans: BhajanProfile[];
  sessionMinutes: number;
  title: string;
  dailyRitual: string;
  note: string;
  modeSummary: string;
}

export function buildRecommendation(form: IntakeForm): RecommendationResult {
  const profile = soundProfiles[form.concern];
  const bhajans = bhajanProfiles[form.concern];
  const sessionMinutes = Math.min(Math.max(form.availableMinutes, 8), 25);

  const ritualTiming =
    form.timeOfDay === 'sunrise'
      ? 'Start with morning stillness and a glass of water.'
      : form.timeOfDay === 'midday'
        ? 'Use it as a reset between demanding work blocks.'
        : form.timeOfDay === 'sunset'
          ? 'Transition from active hours into calmer evening energy.'
          : 'Use this as your final wind-down practice before bed.';

  const experienceModifier =
    form.experience === 'beginner'
      ? 'Keep the session simple: listen first, then hum softly if comfortable.'
      : form.experience === 'regular'
        ? 'Alternate between passive listening and soft chanting for deeper immersion.'
        : 'Add breath ratios and silent pauses between tone cycles to deepen regulation.';

  const natureLayer = form.prefersNatureLayer
    ? 'Blend the drone with a light rain or river texture for comfort.'
    : 'Keep the tone field clean and minimal for focused internal listening.';

  const intensityNote =
    form.stressLevel >= 8 || form.sleepQuality <= 3
      ? 'Recommend a gentler volume and slower entry because the current baseline suggests higher nervous-system load.'
      : 'Current baseline supports a moderate session with steady repetition.';

  const modeSummary =
    form.therapyMode === 'frequency'
      ? 'Primary recommendation emphasizes therapeutic tones and resonance-based listening.'
      : form.therapyMode === 'bhajan'
        ? 'Primary recommendation emphasizes devotional bhajan listening and lyrical grounding.'
        : 'Primary recommendation blends therapeutic tones with devotional bhajan support.';

  return {
    profile,
    bhajans,
    sessionMinutes,
    title: `${concernLabels[form.concern]} Protocol`,
    dailyRitual: `${ritualTiming} ${experienceModifier} ${natureLayer}`,
    note: intensityNote,
    modeSummary,
  };
}
