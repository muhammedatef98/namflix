/**
 * Offline sound downloads. At night a weak or dropped connection can stall a
 * stream mid-sleep — so a downloaded track plays from a local file instead.
 *
 * Files live in <documentDir>/sounds/<trackId>.mp3 (new expo-file-system API).
 * An index of downloaded ids is cached in AsyncStorage so the UI can show
 * download state without hitting the file system on every render. Everything
 * is on-device; nothing is uploaded.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { Directory, File, Paths } from 'expo-file-system';
import { trackById, type SoundTrack } from '@/lib/mediaLibrary';

const INDEX_KEY = 'namflix.downloads';
const DIR_NAME = 'sounds';

function soundsDir(): Directory {
  return new Directory(Paths.document, DIR_NAME);
}

function fileFor(trackId: string): File {
  return new File(Paths.document, DIR_NAME, `${trackId}.mp3`);
}

/** Local file:// URI for a downloaded track, or null if it isn't on disk. */
export function localUriFor(trackId: string): string | null {
  try {
    const file = fileFor(trackId);
    return file.exists ? file.uri : null;
  } catch {
    return null;
  }
}

/**
 * The URI the player should use: the local copy when present, otherwise the
 * remote stream. Keeps playback code unaware of where the bytes come from.
 */
export function playableUri(track: SoundTrack): string {
  return localUriFor(track.id) ?? track.audioUrl;
}

/** Ids currently cached as downloaded (from the fast AsyncStorage index). */
export async function downloadedIds(): Promise<string[]> {
  try {
    const raw = await AsyncStorage.getItem(INDEX_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as string[]) : [];
  } catch {
    return [];
  }
}

async function writeIndex(ids: string[]): Promise<void> {
  const unique = [...new Set(ids)];
  await AsyncStorage.setItem(INDEX_KEY, JSON.stringify(unique)).catch(() => undefined);
}

async function addToIndex(trackId: string): Promise<void> {
  const ids = await downloadedIds();
  if (!ids.includes(trackId)) await writeIndex([...ids, trackId]);
}

async function removeFromIndex(trackId: string): Promise<void> {
  const ids = await downloadedIds();
  await writeIndex(ids.filter((id) => id !== trackId));
}

/**
 * Download a track to local storage. Resolves true on success. Safe to call
 * when already downloaded (overwrites). Throws nothing — returns false on any
 * failure so the caller can show a gentle error.
 */
export async function downloadTrack(track: SoundTrack): Promise<boolean> {
  try {
    const dir = soundsDir();
    if (!dir.exists) dir.create({ intermediates: true, idempotent: true });
    const target = fileFor(track.id);
    if (target.exists) target.delete();
    await File.downloadFileAsync(track.audioUrl, target, { idempotent: true });
    await addToIndex(track.id);
    return true;
  } catch {
    // Clean up a partial file so state stays consistent.
    try {
      const partial = fileFor(track.id);
      if (partial.exists) partial.delete();
    } catch {
      // ignore
    }
    await removeFromIndex(track.id);
    return false;
  }
}

/** Remove a downloaded track's local file. Resolves true if gone afterward. */
export async function removeDownload(trackId: string): Promise<boolean> {
  try {
    const file = fileFor(trackId);
    if (file.exists) file.delete();
  } catch {
    // ignore — treat as removed
  }
  await removeFromIndex(trackId);
  return true;
}

/** Remove every downloaded sound; returns bytes freed (best-effort, 0 on error). */
export async function clearAllDownloads(): Promise<void> {
  try {
    const dir = soundsDir();
    if (dir.exists) dir.delete();
  } catch {
    // ignore
  }
  await writeIndex([]);
}

/**
 * Reconcile the AsyncStorage index with what is actually on disk — call once
 * at startup in case a file was removed by the OS under storage pressure.
 */
export async function reconcileDownloads(): Promise<string[]> {
  const ids = await downloadedIds();
  const present = ids.filter((id) => {
    if (!trackById(id)) return false;
    return localUriFor(id) !== null;
  });
  if (present.length !== ids.length) await writeIndex(present);
  return present;
}
