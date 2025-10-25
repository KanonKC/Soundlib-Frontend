import { useMemo, useState, useEffect } from "react";
import type { ExtendedSound } from "../types/sound";
import AudioWaveform from "./AudioWaveform";
import { Button } from "./ui/button";
import { Card, CardContent } from "./ui/card";
import { Pencil, Play, Square, Trash, X } from "lucide-react";
import EditSoundDialog from "./EditSoundDialog";
import {
	AlertDialog,
	AlertDialogAction,
	AlertDialogCancel,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogHeader,
	AlertDialogTitle,
	AlertDialogTrigger,
} from "./ui/alert-dialog";
import { deleteSoundBySlug } from "@/services/sound.service";

interface CompactSoundCardProps {
	sound: ExtendedSound;
	playingAudios: Record<string, HTMLAudioElement>;
	onPlaySound: (sound: ExtendedSound) => void;
    onDelete?: (slug: string) => void;
}

const CompactSoundCard = ({
	sound,
	playingAudios,
	onPlaySound,
    onDelete,
}: CompactSoundCardProps) => {
	const [soundData, setSoundData] = useState<ExtendedSound>(sound);
	const [currentTime, setCurrentTime] = useState(0);
	const [duration, setDuration] = useState(0);
	const [isPlaying, setIsPlaying] = useState(false);
	const [isOpenEditDialog, setIsOpenEditDialog] = useState(false);

	const defaultWaveform = useMemo(() => {
		return Array.from({ length: 20 }, () => 0.6);
	}, []);

	const handleOnDelete = (slug: string) => {
        deleteSoundBySlug(slug)
        onDelete?.(slug);
    };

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
				<CardContent className="">
					{/* Single Row Layout */}
					<div className="flex items-center gap-4 w-full">
						{/* Audio Waveform */}
						<div className="flex-shrink-0">
							<AudioWaveform
								waveform={
									soundData.audioWaveform.length > 0
										? soundData.audioWaveform.filter(
												(_, index) => index % 2 === 0
										  )
										: defaultWaveform.filter(
												(_, index) => index % 2 === 0
										  )
								}
								maxHeight={30}
								minHeight={10}
								width={6}
							/>
						</div>

						{/* Title and Description */}
						<div className="flex-1 min-w-0">
							<h3 className="text-slate-300 font-semibold text-md truncate">
								{soundData.title}
							</h3>
							{soundData.description && (
								<p className="text-slate-400 text-xs truncate mt-1">
									{soundData.description}
								</p>
							)}
						</div>

						{/* Play/Stop Button */}
						<Button
							onClick={() => onPlaySound(soundData)}
							className={`cursor-pointer w-10 h-10 rounded-full flex items-center justify-center transition-all duration-200 flex-shrink-0 ${
								isPlaying
									? "bg-red-600 hover:bg-red-700"
									: "bg-gradient-to-r from-purple-700 to-pink-700 hover:from-purple-800 hover:to-pink-800"
							}`}
						>
							{isPlaying ? (
								<Square className="w-4 h-4 text-white" />
							) : (
								<Play className="w-4 h-4 text-white" />
							)}
						</Button>

						{/* Progress Bar */}
						<div className="flex-1 min-w-0 max-w-32">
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

						{/* Edit Button */}
						<Button
							onClick={() => setIsOpenEditDialog(true)}
							variant="ghost"
							size="sm"
							className="text-slate-400 hover:text-purple-400 hover:bg-slate-800/50 p-2"
						>
							<Pencil className="w-4 h-4" />
						</Button>

						{/* Delete Button */}
						<AlertDialog>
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
										onClick={() => handleOnDelete(sound.slug)}
										className="bg-red-600 hover:bg-red-700"
									>
										Delete
									</AlertDialogAction>
								</AlertDialogFooter>
							</AlertDialogContent>
						</AlertDialog>
					</div>
				</CardContent>
			</Card>
		</>
	);
};

export default CompactSoundCard;
