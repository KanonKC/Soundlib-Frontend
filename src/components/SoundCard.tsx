import { useMemo, useState, useEffect } from "react";
import type { ExtendedSound } from "../types/sound";
import AudioWaveform from "./AudioWaveform";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "./ui/card";
import { Pencil, Play, Square } from "lucide-react";
import EditSoundDialog from "./EditSoundDialog";
import Geometry from "../../public/geometry.png";

interface SoundCardProps {
	sound: ExtendedSound;
	soundVolumes: Record<string, number>;
	playingAudios: Record<string, HTMLAudioElement>;
	onVolumeChange: (soundId: string, volume: number) => void;
	onPlaySound: (sound: ExtendedSound) => void;
}

const SoundCard = ({
	sound,
	soundVolumes,
	playingAudios,
	onVolumeChange,
	onPlaySound,
}: SoundCardProps) => {
	const [soundData, setSoundData] = useState<ExtendedSound>(sound);
	const [currentTime, setCurrentTime] = useState(0);
	const [duration, setDuration] = useState(0);
	const [isPlaying, setIsPlaying] = useState(false);
	const [isOpenEditDialog, setIsOpenEditDialog] = useState(false);

	const defaultWaveform = useMemo(() => {
		return Array.from({ length: 20 }, () => 0.6);
	}, []);

	// Update progress when audio is playing
	useEffect(() => {
		const audio = playingAudios[soundData.id];
		if (!audio) {
			setIsPlaying(false);
			setCurrentTime(0);
			setDuration(0);
			return;
		}

		setIsPlaying(true);
		setDuration(audio.duration || 0);

		const updateTime = () => {
			const currentTime = audio.currentTime;
			setCurrentTime(currentTime);
		};

		const handleEnded = () => {
			setIsPlaying(false);
			setCurrentTime(0);
		};

		const handleLoadedMetadata = () => {
			setDuration(audio.duration || 0);
		};

		// Add multiple event listeners to ensure we catch all updates
		audio.addEventListener("timeupdate", updateTime);
		audio.addEventListener("progress", updateTime);
		audio.addEventListener("ended", handleEnded);
		audio.addEventListener("loadedmetadata", handleLoadedMetadata);

		// Also use an interval as a fallback for more frequent updates
		const interval = setInterval(() => {
			if (audio && !audio.paused && !audio.ended) {
				setCurrentTime(audio.currentTime);
			}
		}, 100);

		return () => {
			audio.removeEventListener("timeupdate", updateTime);
			audio.removeEventListener("progress", updateTime);
			audio.removeEventListener("ended", handleEnded);
			audio.removeEventListener("loadedmetadata", handleLoadedMetadata);
			clearInterval(interval);
		};
	}, [playingAudios, soundData.id]);

	// Calculate progress percentage
	const progressPercentage =
		duration > 0 ? (currentTime / duration) * 100 : 0;

	// Debug logging (remove in production)
	useEffect(() => {
		if (isPlaying) {
			console.log(
				`Sound ${soundData.id}: currentTime=${currentTime}, duration=${duration}, progress=${progressPercentage}%`
			);
		}
	}, [currentTime, duration, progressPercentage, isPlaying, soundData.id]);

	const handleOnEditSave = (sound: ExtendedSound) => {
		setSoundData(sound);
	};

	return (
		<>
			<EditSoundDialog
				slug={soundData.slug}
				open={isOpenEditDialog}
				onOpenChange={setIsOpenEditDialog}
				onSave={handleOnEditSave}
			/>
			<Card className="bg-slate-900/60 border-slate-800 hover:bg-slate-900/80 transition-colors">
				<CardHeader className="pb-3 border-b border-white/10">
					{/* <div className="flex justify-center">
						<img
							src={Geometry}
							alt="Geometry"
                            width={150}
							className="rounded-lg "
							style={{
								filter: 'drop-shadow(0 0 5px rgba(255, 255, 255, 0.8))',
							}}
						/>
					</div> */}
					<div className="flex items-start justify-center">
						<div>
							<AudioWaveform
								waveform={
									soundData.audioWaveform.length > 0
										? soundData.audioWaveform
										: defaultWaveform
								}
								maxHeight={30}
								minHeight={10}
								width={5}
							/>
						</div>
						{/* <AlertDialog>
						<AlertDialogTrigger asChild>
							<Button
								variant="ghost"
								size="sm"
								className="text-slate-400 hover:text-red-400"
							>
								×
							</Button>
						</AlertDialogTrigger>
						<AlertDialogContent className="bg-slate-900 border-slate-800">
							<AlertDialogHeader>
								<AlertDialogTitle className="text-white">
									Delete Sound
								</AlertDialogTitle>
								<AlertDialogDescription className="text-slate-300">
									Are you sure you want to delete "
									{sound.title}"? This action cannot be
									undone.
								</AlertDialogDescription>
							</AlertDialogHeader>
							<AlertDialogFooter>
								<AlertDialogCancel className="bg-slate-800 text-white hover:bg-slate-700">
									Cancel
								</AlertDialogCancel>
								<AlertDialogAction
									onClick={() => onDelete(sound.slug)}
									className="bg-red-600 hover:bg-red-700"
								>
									Delete
								</AlertDialogAction>
							</AlertDialogFooter>
						</AlertDialogContent>
					</AlertDialog> */}
					</div>
					<CardDescription className="text-slate-300 text-center text-md font-semibold">
						{soundData.title}
					</CardDescription>
				</CardHeader>
				<CardContent className="pt-0">
					{soundData.description && (
						<p className="text-slate-400 text-sm mb-3 line-clamp-2">
							{soundData.description}
						</p>
					)}

					{/* {sound.tags.length > 0 && (
					<div className="flex flex-wrap gap-1 mb-4">
						{sound.tags.map((tag, index) => (
							<Badge
								key={index}
								variant="secondary"
								className="bg-purple-900/60 text-purple-300 text-xs"
							>
								{tag}
							</Badge>
						))}
					</div>
				)} */}

					{/* Audio Waveform */}

					{/* Volume Slider */}
					{/* <div className="mb-4">
					<label className="text-slate-300 text-sm mb-2 block">
						Volume
					</label>
					<input
						type="range"
						min="0"
						max="100"
						step="1"
						value={(soundVolumes[sound.id] ?? 0.5) * 100}
						onChange={(e) =>
							onVolumeChange(
								sound.id,
								parseFloat(e.target.value) / 100
							)
						}
						className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer slider"
						style={{
							background: `linear-gradient(to right, #5a00b3 0%, #5a00b3 ${
								(soundVolumes[sound.id] ?? 0.5) * 100
							}%, #1f2937 ${
								(soundVolumes[sound.id] ?? 0.5) * 100
							}%, #1f2937 100%)`,
						}}
					/>
				</div> */}

					<div className="flex items-center gap-2">
						{/* Play/Stop Button */}
						<Button
							onClick={() => onPlaySound(soundData)}
							className={`cursor-pointer w-12 h-12 rounded-full flex items-center justify-center transition-all duration-200 flex-shrink-0 ${
								isPlaying
									? "bg-red-600 hover:bg-red-700"
									: "bg-gradient-to-r from-purple-700 to-pink-700 hover:from-purple-800 hover:to-pink-800"
							}`}
						>
							{isPlaying ? (
								<Square className="w-6 h-6 text-white" />
							) : (
								<Play className="w-6 h-6 text-white" />
							)}
						</Button>

						{/* Progress Bar - Always visible */}
						<div className="flex-1 min-w-0">
							<div className="w-full bg-slate-800 rounded-full h-2">
								<div
									className="bg-gradient-to-r from-purple-600 to-pink-600 h-2 rounded-full transition-all duration-100"
									style={{
										width: `${Math.max(
											progressPercentage,
											0
										)}%`,
										minWidth:
											progressPercentage === 0
												? "0px"
												: "0px",
									}}
								></div>
							</div>
						</div>
					</div>
				</CardContent>
			</Card>
		</>
	);
};

export default SoundCard;
