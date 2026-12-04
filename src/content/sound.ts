/**
 * The website's sound settings, edited in the admin (Site Settings › Sound & audio). The greeting is the short spoken
 * "Hi" that plays once, as the homepage hero appears after the opening sequence (see src/greeting.ts). Visitors switch
 * every optional sound on or off with the sound control beside the theme switch; that choice is theirs and is kept in
 * their browser (src/audio.ts), while these settings are the site's.
 */
export type GreetingSettings = {
  /** Off here means it never plays, whatever a visitor's own sound setting. */
  enabled: boolean
  /** A site path (/media/…, /uploads/…) or an https URL to an MP3, M4A, WAV or OGG file; empty means no greeting. */
  src: string
  /** The file's name as it was uploaded, shown in the admin. */
  name: string
  /** Playback volume, 0–1. */
  volume: number
  /** The file last removed, so the admin can put it back. */
  _removed_src?: string
  _removed_name?: string
}

export type SoundSettings = { greeting: GreetingSettings }

export const SOUND: SoundSettings = {
  greeting: {
    enabled: true,
    src: '/media/sound/greeting-hi.mp3',
    name: 'ElevenLabs_2026-11-26T19_44_30_Jerry B. - Conversational Marketing Voice_pvc_s50_sim75_v4.mp3',
    // The recording peaks at −5.6 dB: at 0.6 it sits at a speaking level beside the interface sounds, not above them.
    volume: 0.6,
  },
}
