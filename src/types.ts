export type Concern =
  | 'stress'
  | 'anxiety'
  | 'sleep'
  | 'focus'
  | 'lowMood';

export type TimeOfDay = 'sunrise' | 'midday' | 'sunset' | 'night';
export type ExperienceLevel = 'beginner' | 'regular' | 'advanced';
export type TherapyMode = 'frequency' | 'bhajan' | 'blended';

export interface IntakeForm {
  name: string;
  age: string;
  concern: Concern;
  stressLevel: number;
  sleepQuality: number;
  availableMinutes: number;
  timeOfDay: TimeOfDay;
  experience: ExperienceLevel;
  therapyMode: TherapyMode;
  prefersNatureLayer: boolean;
}

export interface SoundProfile {
  id: string;
  title: string;
  mantraFocus: string;
  rationale: string;
  emotionalGoal: string;
  baseFrequency: number;
  pulseRate: number;
  overtones: number[];
  color: string;
  guidance: string[];
}

export interface BhajanProfile {
  id: string;
  title: string;
  deityFocus: string;
  style: string;
  intendedBenefit: string;
  bestTime: TimeOfDay;
  duration: string;
  rationale: string;
}

export interface JournalEntry {
  id: string;
  date: string;
  moodBefore: number;
  moodAfter: number;
  notes: string;
}
