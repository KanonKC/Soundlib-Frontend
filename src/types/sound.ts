// TypeScript interfaces for Sound API requests and responses

export interface CreateSoundRequest {
    slug: string;
    title: string;
    author?: string;
    description?: string;
    tags?: string[];
    fileType: string;
    base64: string;
}

export interface UpdateSoundRequest {
    title?: string;
    author?: string;
    description?: string;
    tags?: string[];
}

export interface ExtendedSound {
    id: string;
    slug: string;
    title: string;
    author: string | null;
    description: string | null;
    tags: string[];
    fileType: string;
    audioWaveform: number[];
}

export interface ListResponse<T> {
    data: T;
    total: number;
}

export interface ApiError {
    error: string;
}
