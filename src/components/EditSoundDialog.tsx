import { Loader2, X } from "lucide-react";
import React, { useCallback, useEffect, useState } from "react";
import { getSoundBySlug, updateSoundBySlug } from "../services/sound.service";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle
} from "./ui/dialog";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Textarea } from "./ui/textarea";
import type { ExtendedSound } from "@/types/sound";

interface EditSoundDialogProps {
	slug: string;
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onSave?: (sound: ExtendedSound) => void;
}

interface EditSoundData {
	title: string;
	author: string;
	description: string;
	tags: string[];
}

const EditSoundDialog = ({ slug, open, onOpenChange, onSave }: EditSoundDialogProps) => {
	const [formData, setFormData] = useState<EditSoundData>({
		title: "",
		author: "",
		description: "",
		tags: [],
	});
	const [newTag, setNewTag] = useState("");
	const [errors, setErrors] = useState<Partial<EditSoundData>>({});
	const [isLoading, setIsLoading] = useState(false);
	const [isSaving, setIsSaving] = useState(false);
	const [fetchError, setFetchError] = useState<string | null>(null);
	const fetchSoundData = useCallback(async () => {
		setIsLoading(true);
		setFetchError(null);

		try {
			const sound = await getSoundBySlug(slug);
			setFormData({
				title: sound.title,
				author: sound.author || "",
				description: sound.description || "",
				tags: sound.tags || [],
			});
		} catch (error) {
			console.error("Error fetching sound data:", error);
			setFetchError("Failed to load sound data. Please try again.");
		} finally {
			setIsLoading(false);
		}
	}, [slug]);

	// Fetch sound data when dialog opens
	useEffect(() => {
		if (slug && open) {
			fetchSoundData();
		}
	}, [slug, fetchSoundData, open]);

	const handleInputChange = (field: keyof EditSoundData, value: string) => {
		setFormData((prev) => ({
			...prev,
			[field]: value,
		}));

		// Clear error when user starts typing
		if (errors[field]) {
			setErrors((prev) => ({
				...prev,
				[field]: undefined,
			}));
		}
	};

	const handleAddTag = () => {
		if (newTag.trim() && !formData.tags.includes(newTag.trim())) {
			setFormData((prev) => ({
				...prev,
				tags: [...prev.tags, newTag.trim()],
			}));
			setNewTag("");
		}
	};

	const handleRemoveTag = (tagToRemove: string) => {
		setFormData((prev) => ({
			...prev,
			tags: prev.tags.filter((tag) => tag !== tagToRemove),
		}));
	};

	const handleKeyPress = (e: React.KeyboardEvent) => {
		if (e.key === "Enter") {
			e.preventDefault();
			handleAddTag();
		}
	};

	const validateForm = (): boolean => {
		const newErrors: Partial<EditSoundData> = {};

		if (!formData.title.trim()) {
			newErrors.title = "Title is required";
		}

		if (formData.title.length > 100) {
			newErrors.title = "Title must be less than 100 characters";
		}

		if (formData.description.length > 500) {
			newErrors.description =
				"Description must be less than 500 characters";
		}

		setErrors(newErrors);
		return Object.keys(newErrors).length === 0;
	};

	const handleSave = async () => {
		if (!validateForm()) return;

		setIsSaving(true);
		setErrors({});

		try {
			await updateSoundBySlug(slug, formData);
            onOpenChange(false);
            const sound = await getSoundBySlug(slug);
            onSave?.(sound);
		} catch (error) {
			console.error("Error saving sound:", error);
			setErrors({ title: "Failed to save changes. Please try again." });
		} finally {
			setIsSaving(false);
		}
	};

	const handleCancel = () => {
		setFormData({
			title: "",
			author: "",
			description: "",
			tags: [],
		});
		setErrors({});
		setFetchError(null);
        onOpenChange(false);
	};

	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent className="bg-slate-900 border-slate-800 text-white max-w-md">
				<DialogHeader>
					<DialogTitle className="text-xl font-semibold">
						Edit Sound
					</DialogTitle>
					<DialogDescription className="text-slate-300">
						Update the details for this sound file.
					</DialogDescription>
				</DialogHeader>

				<div className="space-y-4 py-4">
					{/* Loading State */}
					{isLoading && (
						<div className="flex items-center justify-center py-8">
							<Loader2 className="w-6 h-6 animate-spin text-purple-500" />
							<span className="ml-2 text-slate-300">
								Loading sound data...
							</span>
						</div>
					)}

					{/* Error State */}
					{fetchError && (
						<div className="bg-red-900/20 border border-red-500/50 rounded-lg p-4">
							<p className="text-red-400 text-sm">{fetchError}</p>
							<Button
								onClick={fetchSoundData}
								className="mt-2 bg-red-600 hover:bg-red-700 text-white text-sm"
								size="sm"
							>
								Retry
							</Button>
						</div>
					)}

					{/* Form Content - Only show when not loading and no fetch error */}
					{!isLoading && !fetchError && (
						<>
							{/* Slug Field  */}
							<div className="space-y-2">
								<Label
									htmlFor="slug"
									className="text-slate-300"
								>
									Slug
								</Label>
								<Input
									id="slug"
									value={slug}
									className="bg-slate-800 border-slate-700 text-white focus:border-purple-500"
									disabled
								/>
							</div>
							{/* Title Field */}
							<div className="space-y-2">
								<Label
									htmlFor="title"
									className="text-slate-300"
								>
									Title *
								</Label>
								<Input
									id="title"
									value={formData.title}
									onChange={(e) =>
										handleInputChange(
											"title",
											e.target.value
										)
									}
									className="bg-slate-800 border-slate-700 text-white focus:border-purple-500"
									placeholder="Enter sound title"
									disabled={isSaving}
								/>
								{errors.title && (
									<p className="text-red-400 text-sm">
										{errors.title}
									</p>
								)}
							</div>

							{/* Author Field */}
							<div className="space-y-2">
								<Label
									htmlFor="author"
									className="text-slate-300"
								>
									Author
								</Label>
								<Input
									id="author"
									value={formData.author}
									onChange={(e) =>
										handleInputChange(
											"author",
											e.target.value
										)
									}
									className="bg-slate-800 border-slate-700 text-white focus:border-purple-500"
									placeholder="Enter author name"
									disabled={isSaving}
								/>
							</div>

							{/* Description Field */}
							<div className="space-y-2">
								<Label
									htmlFor="description"
									className="text-slate-300"
								>
									Description
								</Label>
								<Textarea
									id="description"
									value={formData.description}
									onChange={(e) =>
										handleInputChange(
											"description",
											e.target.value
										)
									}
									className="bg-slate-800 border-slate-700 text-white focus:border-purple-500 resize-none"
									placeholder="Enter sound description"
									rows={3}
									disabled={isSaving}
								/>
								{errors.description && (
									<p className="text-red-400 text-sm">
										{errors.description}
									</p>
								)}
							</div>

							{/* Tags Field */}
							<div className="space-y-2">
								<Label className="text-slate-300">Tags</Label>
								<div className="flex gap-2">
									<Input
										value={newTag}
										onChange={(e) =>
											setNewTag(e.target.value)
										}
										onKeyPress={handleKeyPress}
										className="bg-slate-800 border-slate-700 text-white focus:border-purple-500"
										placeholder="Add a tag"
										disabled={isSaving}
									/>
									<Button
										type="button"
										onClick={handleAddTag}
										className="bg-purple-600 hover:bg-purple-700 text-white"
										disabled={!newTag.trim() || isSaving}
									>
										Add
									</Button>
								</div>

								{/* Display Tags */}
								{formData.tags.length > 0 && (
									<div className="flex flex-wrap gap-2 mt-2">
										{formData.tags.map((tag, index) => (
											<Badge
												key={index}
												variant="secondary"
												className="bg-purple-900/60 text-purple-300 flex items-center gap-1"
											>
												{tag}
												<button
													onClick={() =>
														handleRemoveTag(tag)
													}
													className="ml-1 hover:text-red-400 transition-colors"
													disabled={isSaving}
												>
													<X className="w-3 h-3" />
												</button>
											</Badge>
										))}
									</div>
								)}
							</div>
						</>
					)}
				</div>

				<DialogFooter className="gap-2">
					<Button
						variant="outline"
						onClick={handleCancel}
						className="border-slate-700 text-slate-300 hover:bg-slate-800"
						disabled={isSaving}
					>
						Cancel
					</Button>
					<Button
						onClick={handleSave}
						className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white"
						disabled={isSaving || isLoading || !!fetchError}
					>
						{isSaving ? (
							<>
								<Loader2 className="w-4 h-4 animate-spin mr-2" />
								Saving...
							</>
						) : (
							"Save Changes"
						)}
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
};

export default EditSoundDialog;
