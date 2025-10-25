import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Textarea } from "../components/ui/textarea";
import { createSound } from "../services/sound.service";
import type { CreateSoundRequest } from "../types/sound";

const UploadSound = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState<CreateSoundRequest>({
    slug: "",
    title: "",
    author: "",
    description: "",
    tags: [],
    fileType: "",
    base64: ""
  });
  const [tagInput, setTagInput] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      setFormData(prev => ({
        ...prev,
        fileType: file.name.split('.').pop() || '',
        slug: file.name.split('.')[0].toLowerCase().replace(/[^a-z0-9]/g, '-')
      }));

      // Convert file to base64
      const reader = new FileReader();
      reader.onload = (e) => {
        const base64 = e.target?.result as string;
        setFormData(prev => ({
          ...prev,
          base64: base64.split(',')[1] // Remove data:audio/...;base64, prefix
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleInputChange = (field: keyof CreateSoundRequest, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleAddTag = () => {
    if (tagInput.trim() && !formData.tags?.includes(tagInput.trim())) {
      setFormData(prev => ({
        ...prev,
        tags: [...(prev.tags || []), tagInput.trim()]
      }));
      setTagInput("");
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setFormData(prev => ({
      ...prev,
      tags: prev.tags?.filter(tag => tag !== tagToRemove) || []
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!selectedFile) {
      alert("Please select a sound file");
      return;
    }

    if (!formData.title.trim()) {
      alert("Please enter a title");
      return;
    }

    if (!formData.slug.trim()) {
      alert("Please enter a slug");
      return;
    }

    if (!formData.tags) {
        formData.tags = [];
    }

    try {
      setLoading(true);
      await createSound(formData);
      navigate("/");
    } catch (error) {
      console.error("Failed to upload sound:", error);
      alert("Failed to upload sound. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto">
      <Card className="bg-slate-900/60 border-slate-800">
        <CardHeader>
          <CardTitle className="text-white text-2xl">Upload New Sound</CardTitle>
          <CardDescription className="text-slate-300">
            Add a new sound to your library
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* File Upload */}
            <div className="space-y-2">
              <Label htmlFor="file" className="text-white">Sound File</Label>
              <Input
                id="file"
                type="file"
                accept="audio/*"
                onChange={handleFileChange}
                className="bg-slate-800 border-slate-700 text-white file:bg-purple-800 file:text-white file:border-0 file:rounded-md file:px-4 file:py-2"
              />
              {selectedFile && (
                <p className="text-slate-300 text-sm">Selected: {selectedFile.name}</p>
              )}
            </div>

            {/* Title */}
            <div className="space-y-2">
              <Label htmlFor="title" className="text-white">Title *</Label>
              <Input
                id="title"
                value={formData.title}
                onChange={(e) => handleInputChange("title", e.target.value)}
                placeholder="Enter sound title"
                className="bg-slate-800 border-slate-700 text-white placeholder:text-slate-500"
                required
              />
            </div>

            {/* Slug */}
            <div className="space-y-2">
              <Label htmlFor="slug" className="text-white">Slug *</Label>
              <Input
                id="slug"
                value={formData.slug}
                onChange={(e) => handleInputChange("slug", e.target.value)}
                placeholder="Enter URL-friendly slug"
                className="bg-slate-800 border-slate-700 text-white placeholder:text-slate-500"
                required
              />
              <p className="text-slate-400 text-xs">
                This will be used in the URL. Use lowercase letters, numbers, and hyphens only.
              </p>
            </div>

            {/* Author */}
            <div className="space-y-2">
              <Label htmlFor="author" className="text-white">Author</Label>
              <Input
                id="author"
                value={formData.author}
                onChange={(e) => handleInputChange("author", e.target.value)}
                placeholder="Enter author name"
                className="bg-slate-800 border-slate-700 text-white placeholder:text-slate-500"
              />
            </div>

            {/* Description */}
            <div className="space-y-2">
              <Label htmlFor="description" className="text-white">Description</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => handleInputChange("description", e.target.value)}
                placeholder="Enter description"
                className="bg-slate-800 border-slate-700 text-white placeholder:text-slate-500"
                rows={3}
              />
            </div>

            {/* Tags */}
            <div className="space-y-2">
              <Label className="text-white">Tags</Label>
              <div className="flex gap-2">
                <Input
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  placeholder="Enter tag"
                  className="bg-slate-800 border-slate-700 text-white placeholder:text-slate-500"
                  onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddTag())}
                />
                <Button type="button" onClick={handleAddTag} variant="outline" className="border-slate-700 text-white hover:bg-slate-800">
                  Add
                </Button>
              </div>
              {formData.tags?.length && formData.tags?.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-2">
                  {formData.tags?.map((tag, index) => (
                    <span
                      key={index}
                      className="bg-purple-900/60 text-purple-300 px-2 py-1 rounded-md text-sm flex items-center gap-1"
                    >
                      {tag}
                      <button
                        type="button"
                        onClick={() => handleRemoveTag(tag)}
                        className="text-purple-300 hover:text-white"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Submit Buttons */}
            <div className="flex gap-4 pt-4">
              <Button
                type="submit"
                disabled={loading || !selectedFile || !formData.title.trim() || !formData.slug.trim()}
                className="bg-gradient-to-r from-purple-700 to-pink-700 hover:from-purple-800 hover:to-pink-800 disabled:opacity-50"
              >
                {loading ? "Uploading..." : "Upload Sound"}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => navigate("/")}
                className="border-slate-700 text-white hover:bg-slate-800"
              >
                Cancel
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default UploadSound;
