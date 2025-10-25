import axios from "axios";
import type { CreateSoundRequest, UpdateSoundRequest, ExtendedSound, ListResponse } from "../types/sound";

const backendAPI = axios.create({
    baseURL: import.meta.env.VITE_BACKEND_URL,
})

/**
 * Create a new sound
 * @param soundData - The sound data to create
 * @returns Promise<ExtendedSound> - The created sound
 */
export async function createSound(soundData: CreateSoundRequest): Promise<ExtendedSound> {
    try {
        console.log('Creating sound:', import.meta.env.VITE_BACKEND_API_URL);
        const response = await backendAPI.post<ExtendedSound>('/sounds', soundData);
        return response.data;
    } catch (error) {
        if (axios.isAxiosError(error)) {
            throw new Error(error.response?.data?.error || 'Failed to create sound');
        }
        throw error;
    }
}

/**
 * Get a sound by its slug
 * @param slug - The sound's slug
 * @returns Promise<ExtendedSound> - The sound data
 */
export async function getSoundBySlug(slug: string): Promise<ExtendedSound> {
    try {
        const response = await backendAPI.get<ExtendedSound>(`/sounds/${slug}`);
        return response.data;
    } catch (error) {
        if (axios.isAxiosError(error)) {
            throw new Error(error.response?.data?.error || 'Failed to get sound');
        }
        throw error;
    }
}

/**
 * Get all sounds
 * @returns Promise<ListResponse<ExtendedSound[]>> - The list of sounds
 */
export async function getAllSounds(): Promise<ListResponse<ExtendedSound[]>> {
    try {
        const response = await backendAPI.get<ListResponse<ExtendedSound[]>>('/sounds');
        return response.data;
    } catch (error) {
        if (axios.isAxiosError(error)) {
            throw new Error(error.response?.data?.error || 'Failed to get all sounds');
        }
        throw error;
    }
}

/**
 * Update a sound by its slug
 * @param slug - The sound's slug
 * @param updateData - The data to update
 * @returns Promise<void>
 */
export async function updateSoundBySlug(slug: string, updateData: UpdateSoundRequest): Promise<void> {
    try {
        await backendAPI.put(`/sounds/${slug}`, updateData);
    } catch (error) {
        if (axios.isAxiosError(error)) {
            throw new Error(error.response?.data?.error || 'Failed to update sound');
        }
        throw error;
    }
}

/**
 * Delete a sound by its slug
 * @param slug - The sound's slug
 * @returns Promise<void>
 */
export async function deleteSoundBySlug(slug: string): Promise<void> {
    try {
        await backendAPI.delete(`/sounds/${slug}`);
    } catch (error) {
        if (axios.isAxiosError(error)) {
            throw new Error(error.response?.data?.error || 'Failed to delete sound');
        }
        throw error;
    }
}