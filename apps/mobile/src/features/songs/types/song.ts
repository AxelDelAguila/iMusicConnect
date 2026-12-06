export type Song = {
    id: string;
    artist_profile_id: string;
    title: string;
    description: string | null;
    audio_url: string;
    duration_seconds: number;
    spotify_url: string | null;
    is_snippet: boolean;
    created_at: string;
};

export type AudioMimeType =
    | 'audio/mpeg'
    | 'audio/mp4'
    | 'audio/x-m4a'
    | 'audio/wav'
    | 'audio/x-wav';

export type SongAudioAsset = {
    uri: string;
    name: string;
    mimeType: AudioMimeType;
    fileSize: number;
    durationSeconds: number;
};
