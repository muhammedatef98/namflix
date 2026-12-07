import AsyncStorage from '@react-native-async-storage/async-storage';
import { savePreset, removePreset, getPresets } from '@/lib/mixerPresets';
import { rememberLastTrack, getLastTrack, rememberLastMix, getLastMix } from '@/lib/lastSession';
import { logError, getErrors, clearErrors } from '@/lib/errorLog';

beforeEach(async () => {
  await AsyncStorage.clear();
});

describe('mixerPresets', () => {
  it('saves a named blend newest-first and recalls it', async () => {
    await savePreset('Rain + fan', ['rain-soft', 'fan-turn']);
    const next = await savePreset('Storm', ['rain-tent', 'fire-camp']);
    expect(next[0].name).toBe('Storm');
    expect(next[1].trackIds).toEqual(['rain-soft', 'fan-turn']);
  });

  it('ignores an empty name or empty blend', async () => {
    await savePreset('   ', ['rain-soft']);
    await savePreset('Nope', []);
    expect(await getPresets()).toHaveLength(0);
  });

  it('removes a preset by id', async () => {
    const saved = await savePreset('A', ['rain-soft']);
    const after = await removePreset(saved[0].id);
    expect(after).toHaveLength(0);
  });
});

describe('lastSession', () => {
  it('remembers the last single track', async () => {
    await rememberLastTrack('waves-real');
    expect(await getLastTrack()).toBe('waves-real');
  });

  it('remembers a non-empty mix and ignores an empty one', async () => {
    await rememberLastMix(['rain-soft', 'fan-turn']);
    expect(await getLastMix()).toEqual(['rain-soft', 'fan-turn']);
    await rememberLastMix([]);
    expect(await getLastMix()).toEqual(['rain-soft', 'fan-turn']); // unchanged
  });
});

describe('errorLog', () => {
  it('stores newest-first and caps the log', async () => {
    for (let i = 0; i < 25; i++) await logError(new Error(`e${i}`));
    const errors = await getErrors();
    expect(errors).toHaveLength(20); // MAX_ENTRIES
    expect(errors[0].message).toBe('e24'); // newest first
  });

  it('clears the log', async () => {
    await logError(new Error('boom'));
    await clearErrors();
    expect(await getErrors()).toHaveLength(0);
  });

  it('records a plain string too', async () => {
    await logError('not an Error');
    const [entry] = await getErrors();
    expect(entry.message).toBe('not an Error');
  });
});
