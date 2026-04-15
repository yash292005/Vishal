import { useEffect, useMemo, useRef, useState } from 'react';
import { buildRecommendation } from './utils/recommendation';
import type {
  Concern,
  ExperienceLevel,
  IntakeForm,
  TherapyMode,
  TimeOfDay,
} from './types';
import { concernLabels } from './data/profiles';

interface MelodyNote {
  id: string;
  label: string;
  frequency: number;
  duration: number;
  gain: number;
}

const STORAGE_KEY = 'samasoothe-last-form';

const defaultForm: IntakeForm = {
  name: 'Listener',
  age: '29',
  concern: 'stress',
  stressLevel: 7,
  sleepQuality: 5,
  availableMinutes: 12,
  timeOfDay: 'sunset',
  experience: 'beginner',
  therapyMode: 'blended',
  prefersNatureLayer: true,
};

const swaraLabels = ['Sa', 'Re', 'Ga', 'Ma', 'Pa', 'Dha', 'Ni'];

const scaleMap: Record<Concern, number[]> = {
  stress: [0, 2, 5, 7, 9],
  anxiety: [0, 1, 5, 7, 8],
  sleep: [0, 3, 5, 7, 10],
  focus: [0, 2, 4, 7, 9],
  lowMood: [0, 2, 4, 7, 11],
};

const contourMap: Record<Concern, string> = {
  stress: 'descending repose',
  anxiety: 'return-to-tonic loops',
  sleep: 'long descending release',
  focus: 'balanced arch phrases',
  lowMood: 'gentle rising warmth',
};

const textureMap: Record<TherapyMode, string> = {
  frequency: 'tonal drone with slow shimmer',
  bhajan: 'chant-led phrasing with airy sustain',
  blended: 'drone, chant contour, and ambient wash',
};

const timeLabels: Record<TimeOfDay, string> = {
  sunrise: 'Sunrise',
  midday: 'Midday',
  sunset: 'Sunset',
  night: 'Night',
};

const experienceLabels: Record<ExperienceLevel, string> = {
  beginner: 'Beginner',
  regular: 'Regular',
  advanced: 'Advanced',
};

const modeLabels: Record<TherapyMode, string> = {
  frequency: 'Frequency-first',
  bhajan: 'Bhajan-led',
  blended: 'Blended',
};

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

function getBaseTonic(timeOfDay: TimeOfDay, concern: Concern) {
  const timeOffset =
    timeOfDay === 'sunrise' ? 0 :
    timeOfDay === 'midday' ? 18 :
    timeOfDay === 'sunset' ? -12 :
    -28;

  const concernOffset =
    concern === 'sleep' ? -24 :
    concern === 'stress' ? -12 :
    concern === 'anxiety' ? -8 :
    concern === 'focus' ? 10 :
    16;

  return 220 + timeOffset + concernOffset;
}

function createComposition(form: IntakeForm) {
  const recommendation = buildRecommendation(form);
  const tonic = getBaseTonic(form.timeOfDay, form.concern);
  const scale = scaleMap[form.concern];
  const noteCount = clamp(
    Math.round(form.availableMinutes / 2) + (form.experience === 'advanced' ? 4 : 2),
    6,
    12,
  );
  const calmBias = form.concern === 'stress' || form.concern === 'sleep' || form.concern === 'anxiety';
  const beatSeconds = clamp(60 / recommendation.profile.pulseRate, 0.8, 2.8);
  const notes: MelodyNote[] = [];

  for (let index = 0; index < noteCount; index += 1) {
    const phrasePosition = index / Math.max(noteCount - 1, 1);
    const mirrored = calmBias ? 1 - phrasePosition : phrasePosition;
    const scaleIndex = clamp(
      Math.round(mirrored * (scale.length - 1)) + (index % 3 === 0 ? 0 : index % 2),
      0,
      scale.length - 1,
    );
    const semitone = scale[scaleIndex];
    const octaveShift =
      form.experience === 'advanced' && index > noteCount * 0.66 && form.concern === 'lowMood' ? 12 : 0;
    const durationMultiplier =
      form.concern === 'sleep' ? 1.4 :
      form.concern === 'stress' ? 1.22 :
      form.concern === 'anxiety' ? 1.16 :
      1;
    const duration = Number((beatSeconds * durationMultiplier).toFixed(2));
    const frequency = Number((tonic * 2 ** ((semitone + octaveShift) / 12)).toFixed(2));
    const label = swaraLabels[scaleIndex] ?? 'Sa';
    const gain =
      index === 0 || index === noteCount - 1 ? 0.18 :
      form.therapyMode === 'bhajan' ? 0.16 :
      0.14;

    notes.push({
      id: `note-${index}`,
      label,
      frequency,
      duration,
      gain,
    });
  }

  return {
    recommendation,
    composition: {
      title: `${recommendation.profile.title} for ${form.name || 'Listener'}`,
      subtitle: `${concernLabels[form.concern]} tuned for ${timeLabels[form.timeOfDay].toLowerCase()} restoration`,
      tonic,
      tempo: Math.round(60 / beatSeconds),
      phraseLength: Number(notes.reduce((sum, note) => sum + note.duration, 0).toFixed(1)),
      notes,
      contour: contourMap[form.concern],
      texture: textureMap[form.therapyMode],
      guidance: recommendation.profile.guidance[0],
    },
  };
}

export default function App() {
  const [form, setForm] = useState<IntakeForm>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);

    if (!saved) {
      return defaultForm;
    }

    try {
      return { ...defaultForm, ...JSON.parse(saved) } as IntakeForm;
    } catch {
      return defaultForm;
    }
  });
  const [{ recommendation, composition }, setGenerated] = useState(() => createComposition(defaultForm));
  const [isPlaying, setIsPlaying] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [activeNote, setActiveNote] = useState<string | null>(null);

  const audioContextRef = useRef<AudioContext | null>(null);
  const masterGainRef = useRef<GainNode | null>(null);
  const droneRefs = useRef<OscillatorNode[]>([]);
  const timeoutRefs = useRef<number[]>([]);
  const loopTimeoutRef = useRef<number | null>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    setGenerated(createComposition(form));
    localStorage.setItem(STORAGE_KEY, JSON.stringify(form));
  }, [form]);

  useEffect(() => {
    return () => {
      stopPlayback();
      audioContextRef.current?.close().catch(() => undefined);
    };
  }, []);

  const noteSequence = useMemo(
    () => composition.notes.map((note) => `${note.label} ${Math.round(note.frequency)}Hz`).join('  •  '),
    [composition.notes],
  );

  function resetPlaybackState() {
    timeoutRefs.current.forEach((timeout) => window.clearTimeout(timeout));
    timeoutRefs.current = [];

    if (loopTimeoutRef.current) {
      window.clearTimeout(loopTimeoutRef.current);
      loopTimeoutRef.current = null;
    }

    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }

    droneRefs.current.forEach((oscillator) => {
      try {
        oscillator.stop();
      } catch {
        return;
      }
    });
    droneRefs.current = [];
    setActiveNote(null);
  }

  function stopPlayback() {
    resetPlaybackState();

    if (masterGainRef.current && audioContextRef.current) {
      const now = audioContextRef.current.currentTime;
      masterGainRef.current.gain.cancelScheduledValues(now);
      masterGainRef.current.gain.setTargetAtTime(0.0001, now, 0.08);
    }

    setIsPlaying(false);
    setElapsedSeconds(0);
  }

  async function ensureAudioGraph() {
    if (!audioContextRef.current) {
      const context = new window.AudioContext();
      const master = context.createGain();
      master.gain.value = 0.18;
      master.connect(context.destination);
      audioContextRef.current = context;
      masterGainRef.current = master;
    }

    if (audioContextRef.current?.state === 'suspended') {
      await audioContextRef.current.resume();
    }
  }

  function startDrone() {
    if (!audioContextRef.current || !masterGainRef.current) {
      return;
    }

    const now = audioContextRef.current.currentTime;
    const padFrequencies = [composition.tonic / 2, composition.tonic, composition.tonic * 1.5];
    droneRefs.current = padFrequencies.map((frequency, index) => {
      const oscillator = audioContextRef.current!.createOscillator();
      const gain = audioContextRef.current!.createGain();
      oscillator.type = index === 0 ? 'sine' : 'triangle';
      oscillator.frequency.value = frequency;
      gain.gain.value = index === 1 ? 0.04 : 0.022;
      oscillator.connect(gain);
      gain.connect(masterGainRef.current!);
      oscillator.start(now);
      return oscillator;
    });
  }

  function scheduleLoop() {
    if (!audioContextRef.current || !masterGainRef.current) {
      return;
    }

    const context = audioContextRef.current;
    const master = masterGainRef.current;
    const loopLengthMs = composition.phraseLength * 1000;
    let offsetSeconds = 0;

    composition.notes.forEach((note) => {
      const timeout = window.setTimeout(() => {
        if (!audioContextRef.current || !masterGainRef.current) {
          return;
        }

        const oscillator = context.createOscillator();
        const gain = context.createGain();
        const now = context.currentTime;
        const endTime = now + note.duration;

        oscillator.type = form.therapyMode === 'bhajan' ? 'triangle' : 'sine';
        oscillator.frequency.setValueAtTime(note.frequency, now);
        oscillator.frequency.linearRampToValueAtTime(note.frequency * 0.998, endTime);

        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(note.gain, now + 0.18);
        gain.gain.exponentialRampToValueAtTime(0.0001, endTime);

        oscillator.connect(gain);
        gain.connect(master);
        oscillator.start(now);
        oscillator.stop(endTime + 0.02);
        setActiveNote(note.id);

        const clearActive = window.setTimeout(() => setActiveNote((current) => (current === note.id ? null : current)), note.duration * 780);
        timeoutRefs.current.push(clearActive);
      }, offsetSeconds * 1000);

      timeoutRefs.current.push(timeout);
      offsetSeconds += note.duration;
    });

    loopTimeoutRef.current = window.setTimeout(scheduleLoop, loopLengthMs);
  }

  async function startPlayback() {
    stopPlayback();
    await ensureAudioGraph();

    if (!audioContextRef.current || !masterGainRef.current) {
      return;
    }

    const now = audioContextRef.current.currentTime;
    masterGainRef.current.gain.cancelScheduledValues(now);
    masterGainRef.current.gain.setTargetAtTime(0.18, now, 0.12);

    startDrone();
    scheduleLoop();

    timerRef.current = window.setInterval(() => {
      setElapsedSeconds((current) => current + 1);
    }, 1000);

    setIsPlaying(true);
  }

  function updateForm<K extends keyof IntakeForm>(key: K, value: IntakeForm[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  const sessionProgress = Math.min((elapsedSeconds / (recommendation.sessionMinutes * 60)) * 100, 100);

  return (
    <main className="page-shell">
      <section className="hero-panel">
        <div className="brand-ribbon">
          <strong>SamaSoothe AI</strong>
          <span>Sam Veda-inspired calm composition studio</span>
        </div>

        <div className="hero-grid">
          <article className="hero-copy">
            <p className="eyebrow">AI-powered stress relief tool</p>
            <h1>Generate soothing melodies that feel ritual, slow, and safe.</h1>
            <p className="hero-text">
              This studio personalizes a calming melodic contour, drone bed, and restorative listening ritual
              using your stress profile, available time, and preferred mode of support.
            </p>
            <div className="hero-tags">
              <span>Adaptive tonic design</span>
              <span>Web Audio playback</span>
              <span>Guided recovery ritual</span>
            </div>
          </article>

          <aside className="hero-score">
            <p className="eyebrow">Current composition</p>
            <h2>{composition.title}</h2>
            <p>{composition.subtitle}</p>
            <div className="score-grid">
              <article>
                <span>Tonic</span>
                <strong>{Math.round(composition.tonic)} Hz</strong>
              </article>
              <article>
                <span>Tempo</span>
                <strong>{composition.tempo} BPM</strong>
              </article>
              <article>
                <span>Phrase</span>
                <strong>{composition.contour}</strong>
              </article>
              <article>
                <span>Texture</span>
                <strong>{composition.texture}</strong>
              </article>
            </div>
          </aside>
        </div>
      </section>

      <section className="workspace-grid">
        <article className="panel panel-tall">
          <div className="panel-heading">
            <p className="eyebrow">Composer controls</p>
            <h3>Set the emotional brief</h3>
            <p className="supporting-text">
              The generator reshapes pacing, tonal center, and chant contour to keep the result soft and
              restorative rather than dramatic.
            </p>
          </div>

          <div className="form-grid">
            <label>
              Name
              <input value={form.name} onChange={(event) => updateForm('name', event.target.value)} />
            </label>

            <label>
              Age
              <input value={form.age} onChange={(event) => updateForm('age', event.target.value)} />
            </label>

            <label>
              Wellness goal
              <select
                value={form.concern}
                onChange={(event) => updateForm('concern', event.target.value as Concern)}
              >
                {Object.entries(concernLabels).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Session time
              <select
                value={form.timeOfDay}
                onChange={(event) => updateForm('timeOfDay', event.target.value as TimeOfDay)}
              >
                {Object.entries(timeLabels).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Listening experience
              <select
                value={form.experience}
                onChange={(event) => updateForm('experience', event.target.value as ExperienceLevel)}
              >
                {Object.entries(experienceLabels).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Composition mode
              <select
                value={form.therapyMode}
                onChange={(event) => updateForm('therapyMode', event.target.value as TherapyMode)}
              >
                {Object.entries(modeLabels).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="slider-stack">
            <label>
              Stress level: <strong>{form.stressLevel}/10</strong>
              <input
                type="range"
                min="1"
                max="10"
                value={form.stressLevel}
                onChange={(event) => updateForm('stressLevel', Number(event.target.value))}
              />
            </label>

            <label>
              Sleep quality: <strong>{form.sleepQuality}/10</strong>
              <input
                type="range"
                min="1"
                max="10"
                value={form.sleepQuality}
                onChange={(event) => updateForm('sleepQuality', Number(event.target.value))}
              />
            </label>

            <label>
              Available minutes: <strong>{form.availableMinutes}</strong>
              <input
                type="range"
                min="5"
                max="30"
                value={form.availableMinutes}
                onChange={(event) => updateForm('availableMinutes', Number(event.target.value))}
              />
            </label>

            <label className="toggle-row">
              <input
                type="checkbox"
                checked={form.prefersNatureLayer}
                onChange={(event) => updateForm('prefersNatureLayer', event.target.checked)}
              />
              Add a soft nature-like ambience layer
            </label>
          </div>
        </article>

        <article className="panel panel-tinted player-panel">
          <div className="panel-heading">
            <p className="eyebrow">Playback</p>
            <h3>Preview the generated melody</h3>
          </div>

          <div className="player-hero">
            <div>
              <p className="small-label">Live note path</p>
              <p className="note-strip">{noteSequence}</p>
            </div>
            <div className="timer-block">{Math.floor(elapsedSeconds / 60)}:{`${elapsedSeconds % 60}`.padStart(2, '0')}</div>
          </div>

          <div className="button-row">
            <button onClick={startPlayback} disabled={isPlaying}>
              Play soothing loop
            </button>
            <button className="button-secondary" onClick={stopPlayback} disabled={!isPlaying}>
              Stop
            </button>
          </div>

          <div className="stats-row">
            <article>
              <span>Recommended session</span>
              <strong>{recommendation.sessionMinutes} minutes</strong>
            </article>
            <article>
              <span>Playback progress</span>
              <strong>{Math.round(sessionProgress)}%</strong>
            </article>
          </div>

          <div className="guidance-card">
            <strong>Current note focus</strong>
            <p>
              {activeNote
                ? `${composition.notes.find((note) => note.id === activeNote)?.label ?? 'Sa'} is carrying the phrase.`
                : 'Press play to hear the generated contour unfold.'}
            </p>
            <p>{composition.guidance}</p>
          </div>
        </article>

        <article className="panel">
          <div className="panel-heading">
            <p className="eyebrow">AI recommendation</p>
            <h3>{recommendation.title}</h3>
          </div>

          <div className="composition-card" style={{ ['--glow' as string]: recommendation.profile.color }}>
            <div>
              <h4>{recommendation.profile.mantraFocus}</h4>
              <p>{recommendation.profile.rationale}</p>
            </div>
            <span>{recommendation.profile.emotionalGoal}</span>
          </div>

          <div className="insight-grid">
            <article>
              <h5>Mode summary</h5>
              <p>{recommendation.modeSummary}</p>
            </article>
            <article>
              <h5>Generator logic</h5>
              <p>
                Tonic and phrase density adapt to {concernLabels[form.concern].toLowerCase()}, {timeLabels[form.timeOfDay].toLowerCase()}
                {' '}listening, and a {experienceLabels[form.experience].toLowerCase()} profile.
              </p>
            </article>
            <article>
              <h5>Session note</h5>
              <p>{recommendation.note}</p>
            </article>
            <article>
              <h5>Ambient texture</h5>
              <p>
                {form.prefersNatureLayer
                  ? 'A soft atmosphere is implied in the phrasing and playback envelope.'
                  : 'The piece stays cleaner and more meditative, with less ambient bloom.'}
              </p>
            </article>
          </div>
        </article>

        <article className="panel panel-wide">
          <div className="panel-heading">
            <p className="eyebrow">Ritual and inspiration</p>
            <h3>Ground the melody in a calming listening practice</h3>
          </div>

          <div className="ritual-grid">
            <article>
              <span>Daily ritual</span>
              <p>{recommendation.dailyRitual}</p>
            </article>
            <article>
              <span>Phrase architecture</span>
              <p>
                The melody uses a {composition.contour} contour with a {composition.phraseLength}-second cycle to
                encourage slower breathing and reduced mental load.
              </p>
            </article>
            <article>
              <span>Bhajan companions</span>
              <p>{recommendation.bhajans.map((bhajan) => bhajan.title).join(' • ')}</p>
            </article>
            <article>
              <span>Important note</span>
              <p>
                This is a wellness-support composition prototype inspired by Sam Veda chant aesthetics. It is
                not a substitute for clinical care or a formal liturgical rendering.
              </p>
            </article>
          </div>
        </article>
      </section>

      <p className="footer-note">
        Built as an in-browser prototype using React, TypeScript, personalized composition rules, and the Web Audio API.
      </p>
    </main>
  );
}
