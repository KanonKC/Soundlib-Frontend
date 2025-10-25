import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import SoundCard from "../components/SoundCard";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { deleteSoundBySlug, getAllSounds } from "../services/sound.service";
import type { ExtendedSound } from "../types/sound";
import CompactSoundCard from "@/components/CompactSoundCard";

const SoundLibrary = () => {
	const [sounds, setSounds] = useState<ExtendedSound[]>([]);
	const [filteredSounds, setFilteredSounds] = useState<ExtendedSound[]>([]);
	const [searchTerm, setSearchTerm] = useState("");
	const [loading, setLoading] = useState(true);
	const [soundVolumes, setSoundVolumes] = useState<Record<string, number>>(
		{}
	);
	const [playingAudios, setPlayingAudios] = useState<
		Record<string, HTMLAudioElement>
	>({});

	const loadSounds = async () => {
		try {
			setLoading(true);
			const response = await getAllSounds();
			setSounds(response.data);
		} catch (error) {
			console.error("Failed to load sounds:", error);
		} finally {
			setLoading(false);
		}
	};

	const filterSounds = useCallback(() => {
		if (!searchTerm.trim()) {
			setFilteredSounds(sounds);
			return;
		}

		const filtered = sounds.filter(
			(sound) =>
				sound.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
				sound.author
					?.toLowerCase()
					.includes(searchTerm.toLowerCase()) ||
				sound.tags.some((tag) =>
					tag.toLowerCase().includes(searchTerm.toLowerCase())
				)
		);
		setFilteredSounds(filtered);
	}, [sounds, searchTerm]);

	useEffect(() => {
		loadSounds();
	}, []);

	useEffect(() => {
		filterSounds();
	}, [filterSounds]);

	// Cleanup playing audios when component unmounts
	useEffect(() => {
		return () => {
			Object.values(playingAudios).forEach((audio) => {
				audio.pause();
				audio.currentTime = 0;
			});
		};
	}, [playingAudios]);

	const handleDelete = async (slug: string) => {
		try {
			await deleteSoundBySlug(slug);
			setSounds(sounds.filter((sound) => sound.slug !== slug));
		} catch (error) {
			console.error("Failed to delete sound:", error);
		}
	};

	const handleVolumeChange = (soundId: string, volume: number) => {
		setSoundVolumes((prev) => ({
			...prev,
			[soundId]: volume,
		}));

		// Update volume of currently playing audio in real-time
		const playingAudio = playingAudios[soundId];
		if (playingAudio) {
			playingAudio.volume = volume;
		}
	};

	const playSound = (sound: ExtendedSound) => {
		console.log(
			`http://localhost:8000/sound-profiles/${sound.id}.${sound.fileType}`
		);

		// If audio is already playing, pause it
		const existingAudio = playingAudios[sound.id];
		if (existingAudio) {
			existingAudio.pause();
			setPlayingAudios((prev) => {
				const newAudios = { ...prev };
				delete newAudios[sound.id];
				return newAudios;
			});
			return;
		}

		// Stop all currently playing audios from other cards
		Object.values(playingAudios).forEach((audio) => {
			audio.pause();
			audio.currentTime = 0;
		});

		// Clear all playing audios
		setPlayingAudios({});

		const audio = new Audio(
			`http://localhost:8000/sound-profiles/${sound.id}.${sound.fileType}`
		);
		const volume = soundVolumes[sound.id] ?? 0.5; // Default to 50% volume
		audio.volume = volume;

		// Store the audio element for real-time volume control
		setPlayingAudios((prev) => ({
			...prev,
			[sound.id]: audio,
		}));

		// Clean up when audio ends
		audio.addEventListener("ended", () => {
			setPlayingAudios((prev) => {
				const newAudios = { ...prev };
				delete newAudios[sound.id];
				return newAudios;
			});
		});

		audio.addEventListener("error", () => {
			setPlayingAudios((prev) => {
				const newAudios = { ...prev };
				delete newAudios[sound.id];
				return newAudios;
			});
		});

		audio.play().catch(console.error);
	};

	if (loading) {
		return (
			<div className="flex items-center justify-center min-h-[400px]">
				<div className="text-white text-lg">Loading sounds...</div>
			</div>
		);
	}

	return (
		<div className="w-full space-y-6">
			{/* Header */}
			<div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
				<div>
					<h1 className="text-3xl font-bold text-white">
						Sound Library
					</h1>
					<p className="text-slate-300">
						Manage and play your sound collection
					</p>
				</div>
				<Link to="/upload">
					<Button className="bg-gradient-to-r from-purple-700 to-pink-700 hover:from-purple-800 hover:to-pink-800">
						Upload New Sound
					</Button>
				</Link>
			</div>

			{/* Search */}
			<div className="w-full max-w-md">
				<Input
					placeholder="Search by title, author, or tags..."
					value={searchTerm}
					onChange={(e) => setSearchTerm(e.target.value)}
					className="bg-slate-900/60 border-slate-800 text-white placeholder:text-slate-500"
				/>
			</div>

			{/* Sounds Grid */}
			{filteredSounds && filteredSounds.length === 0 ? (
				<div className="text-center py-12">
					<div className="text-slate-400 text-lg">
						{searchTerm
							? "No sounds found matching your search."
							: "No sounds uploaded yet."}
					</div>
					{!searchTerm && (
						<Link to="/upload" className="inline-block mt-4">
							<Button className="bg-gradient-to-r from-purple-700 to-pink-700 hover:from-purple-800 hover:to-pink-800">
								Upload Your First Sound
							</Button>
						</Link>
					)}
				</div>
			) : (
				<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-8">
					{filteredSounds?.map((sound) => (
						<SoundCard
							key={sound.id}
							sound={sound}
							soundVolumes={soundVolumes}
							playingAudios={playingAudios}
							// onDelete={handleDelete}
							onVolumeChange={handleVolumeChange}
							onPlaySound={playSound}
						/>
					))}
				</div>
			)}
		</div>
	);
};

export default SoundLibrary;
