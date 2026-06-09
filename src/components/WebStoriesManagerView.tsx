import React, { useState } from "react";
import { WebStory, WebStoryPage } from "../types";
import { Plus, Edit2, Trash2, Sparkles, Smartphone, Eye, ThumbsUp, Layers, CheckCircle2, AlertCircle, FileImage, Link, Clock, Trash, ChevronUp, ChevronDown } from "lucide-react";

interface WebStoriesManagerViewProps {
  stories: WebStory[];
  mediaFiles: { name: string; url: string; size: number; type: string }[];
  onAddStory: (story: Omit<WebStory, "id" | "views" | "likes" | "slug">) => Promise<void>;
  onUpdateStory: (id: string, updated: Omit<WebStory, "id" | "views" | "likes" | "slug">) => Promise<void>;
  onDeleteStory: (id: string) => Promise<void>;
  onOpenPreview: (story: WebStory) => void;
  activeUserId?: string;
  onUploadSuccess?: () => void;
}

export const WebStoriesManagerView: React.FC<WebStoriesManagerViewProps> = ({
  stories = [],
  mediaFiles = [],
  onAddStory,
  onUpdateStory,
  onDeleteStory,
  onOpenPreview,
  activeUserId,
  onUploadSuccess,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loadingUpload, setLoadingUpload] = useState(false);

  // Form states
  const [title, setTitle] = useState("");
  const [coverImage, setCoverImage] = useState("");
  const [description, setDescription] = useState("");
  const [publisher, setPublisher] = useState("Shrawan Effects Flora Unit");
  const [publisherLogo, setPublisherLogo] = useState("https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=100&h=100&q=80");
  const [publishedDate, setPublishedDate] = useState(new Date().toISOString().split("T")[0]);
  const [pages, setPages] = useState<WebStoryPage[]>([]);

  // Asset selection picker states
  const [pickingTarget, setPickingTarget] = useState<{ type: "cover" | "page"; pageIdx?: number } | null>(null);

  // Active Story selected for Google Discover & SEO Audit score details
  const [activeAuditIdx, setActiveAuditIdx] = useState<number>(0);
  const activeAuditStory = stories[activeAuditIdx] || stories[0] || null;

  // Form Reset
  const resetForm = () => {
    setTitle("");
    setCoverImage("");
    setDescription("");
    setPublisher("Shrawan Effects Flora Unit");
    setPublisherLogo("https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=100&h=100&q=80");
    setPublishedDate(new Date().toISOString().split("T")[0]);
    setPages([]);
    setEditingId(null);
    setIsEditing(false);
  };

  const handleStartCreate = () => {
    resetForm();
    setIsEditing(true);
    // Starter default slide
    setPages([
      { id: "page-1", image: "https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&w=600&q=80", heading: "First Highlight", text: "Brief introductory paragraph details about our visual discovery findings here.", duration: 5 }
    ]);
  };

  const handleStartEdit = (story: WebStory) => {
    setTitle(story.title);
    setCoverImage(story.coverImage);
    setDescription(story.description || "");
    setPublisher(story.publisher || "Shrawan Effects Flora Unit");
    setPublisherLogo(story.publisherLogo || "");
    setPublishedDate(story.publishedDate || new Date().toISOString().split("T")[0]);
    setPages(story.pages ? JSON.parse(JSON.stringify(story.pages)) : []);
    setEditingId(story.id);
    setIsEditing(true);
  };

  // Add a slide to the deck
  const handleAddPage = () => {
    const newPageIdx = pages.length + 1;
    setPages([
      ...pages,
      {
        id: `page-${Date.now()}-${newPageIdx}`,
        image: "https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&w=600&q=80",
        heading: "New Story Page Title",
        text: "Expand details of this ecological scene. Set high resolution imagery.",
        duration: 5
      }
    ]);
  };

  // Move slide up/down
  const handleMovePage = (index: number, direction: "up" | "down") => {
    if (direction === "up" && index === 0) return;
    if (direction === "down" && index === pages.length - 1) return;

    const updated = [...pages];
    const targetIdx = direction === "up" ? index - 1 : index + 1;
    const temp = updated[index];
    updated[index] = updated[targetIdx];
    updated[targetIdx] = temp;
    setPages(updated);
  };

  // Edit individual page fields
  const handlePageFieldChange = (index: number, key: keyof WebStoryPage, value: any) => {
    const updated = [...pages];
    updated[index] = { ...updated[index], [key]: value };
    setPages(updated);
  };

  // Remove slide from deck
  const handleDeletePage = (index: number) => {
    if (pages.length <= 1) {
      alert("A Google Web Story must contain at least 1 page.");
      return;
    }
    const updated = pages.filter((_, idx) => idx !== index);
    setPages(updated);
  };

  // Form Submit handler
  const handleSaveForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !coverImage.trim()) {
      alert("Story Title and Cover Image are required for AMP Web Stories validation.");
      return;
    }

    const payload = {
      title,
      coverImage,
      description,
      publisher,
      publisherLogo,
      publishedDate,
      pages
    };

    try {
      if (editingId) {
        await onUpdateStory(editingId, payload);
      } else {
        await onAddStory(payload);
      }
      resetForm();
    } catch (err: any) {
      alert(`Save failed: ${err.message || "Unknown error"}`);
    }
  };

  // Inline media manager picker callback
  const selectMediaAsUrl = (url: string) => {
    if (!pickingTarget) return;
    if (pickingTarget.type === "cover") {
      setCoverImage(url);
    } else if (pickingTarget.type === "page" && pickingTarget.pageIdx !== undefined) {
      handlePageFieldChange(pickingTarget.pageIdx, "image", url);
    }
    setPickingTarget(null);
  };

  // Google Discover Readiness Score Calculator
  const calculateDiscoverReadinessScore = (story: WebStory | null) => {
    if (!story) return { score: 0, items: [] as { rule: string; passed: boolean; tip: string }[] };
    
    const checklist = [
      {
        rule: "Valid Title (under 70 characters)",
        passed: story.title.length <= 70,
        tip: "Google Discover may truncate longer headers. Keep titles punchy and within 70 characters."
      },
      {
        rule: "Description Included",
        passed: !!story.description && story.description.trim().length > 10,
        tip: "An explanatory meta excerpt informs context categorization indexes on Discover crawls."
      },
      {
        rule: "Sufficient Story Depth (at least 3 pages)",
        passed: (story.pages || []).length >= 3,
        tip: "Google Discover guidelines recommend storytelling depth. Stories with 3 or more slides are indexed at significantly higher frequencies."
      },
      {
        rule: "Valid Publisher Name and Logo",
        passed: !!story.publisher && !!story.publisherLogo,
        tip: "E-E-A-T (Experience, Expertise, Authoritativeness, Trustworthiness) scores require authenticated publisher descriptors."
      },
      {
        rule: "Rich Cover Image",
        passed: !!story.coverImage && story.coverImage.trim().length > 10,
        tip: "Must provide a high resolution portrait card as background backdrop thumbnail element."
      },
      {
        rule: "Short Concise Slides Text",
        passed: !(story.pages || []).some(p => p.text && p.text.split(" ").length > 80),
        tip: "Keep typography readable on smart displays. Slides with over 80 words should be split into new pages."
      },
      {
        rule: "Active Story Page Image References",
        passed: !(story.pages || []).some(p => !p.image),
        tip: "Each dynamic layout sequence slide must feature high-contrast contextual photography."
      }
    ];

    const passedCount = checklist.filter(c => c.passed).length;
    const score = Math.round((passedCount / checklist.length) * 100);

    return { score, items: checklist };
  };

  const auditInfo = calculateDiscoverReadinessScore(activeAuditStory);

  return (
    <div className="space-y-8 animate-fade-in text-[#1a1a1a]">
      
      {/* Top action layout summary */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-neutral-200">
        <div className="space-y-1">
          <h2 className="text-xl font-display font-black tracking-tight text-neutral-900 flex items-center gap-2">
            <Smartphone className="h-5 w-5 text-[#ff5f00]" />
            AMP Web Stories & Discover CRUD Console
          </h2>
          <p className="text-xs text-neutral-500 font-sans">
            Build and publish immersive visual decks compliant with XML Sitemaps protocols and Google Discover algorithmic crawls.
          </p>
        </div>
        {!isEditing && (
          <button
            onClick={handleStartCreate}
            className="bg-[#ff5f00] hover:bg-[#ff8c00] text-white text-xs font-display font-black uppercase tracking-wider px-5 py-3 rounded-xl transition-all hover:scale-103 cursor-pointer flex items-center gap-1.5 shadow-sm"
          >
            <Plus className="w-4 h-4" /> Assemble Web Story
          </button>
        )}
      </div>

      {/* Media Picker Overlay Modal inside stories pane */}
      {pickingTarget && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-55 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-2xl border border-neutral-200 p-6 shadow-2xl flex flex-col max-h-[85vh]">
            <div className="flex items-center justify-between border-b border-neutral-100 pb-3 mb-4">
              <h4 className="text-sm font-bold uppercase tracking-wider text-neutral-900 flex items-center gap-2">
                <FileImage className="w-4 h-4 text-[#ff5f00]" /> Select Asset from Media Library
              </h4>
              <button
                onClick={() => setPickingTarget(null)}
                className="text-neutral-400 hover:text-neutral-700 text-xs font-bold"
              >
                Close Picker
              </button>
            </div>

            {/* Direct Media Upload button group inside Story Picker popup */}
            <div className="mb-4 bg-neutral-50 border border-neutral-150 p-4 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-left">
              <div className="space-y-0.5">
                <p className="text-xs font-bold text-neutral-800">Directly Upload New File</p>
                <p className="text-[10px] text-neutral-500 font-medium font-sans">Bypass the full Admin library screen and insert files straight into slides.</p>
              </div>
              <label className="relative flex items-center justify-center bg-[#ff5f00] hover:bg-[#ff8c00] text-white text-xs font-bold px-4 py-2 rounded-xl cursor-pointer transition select-none shadow-xs shrink-0">
                {loadingUpload ? (
                  <span className="flex items-center gap-1.5 font-sans">
                    <span className="w-3 h-3 rounded-full border-2 border-white border-t-transparent animate-spin" /> Uploading...
                  </span>
                ) : (
                  <span>Upload & Select File 📁</span>
                )}
                <input
                  type="file"
                  accept="image/*"
                  disabled={loadingUpload}
                  className="hidden"
                  onChange={async (e) => {
                    if (e.target.files && e.target.files[0]) {
                      const file = e.target.files[0];
                      const formData = new FormData();
                      formData.append("file", file);
                      try {
                        setLoadingUpload(true);
                        const headers = {} as any;
                        if (activeUserId) {
                          headers["x-user-id"] = activeUserId;
                        }
                        const res = await fetch("/api/upload", {
                          method: "POST",
                          headers,
                          body: formData
                        });
                        if (res.ok) {
                          const data = await res.json();
                          if (onUploadSuccess) {
                            onUploadSuccess(); // refreshes the parent's media list
                          }
                          // Since we want to select this newly uploaded media:
                          selectMediaAsUrl(data.url);
                        } else {
                          const err = await res.json();
                          alert(`Upload failed: ${err.error || "Unknown error"}`);
                        }
                      } catch (err: any) {
                        alert(`Upload error: ${err.message}`);
                      } finally {
                        setLoadingUpload(false);
                      }
                    }
                  }}
                />
              </label>
            </div>

            {mediaFiles.length === 0 ? (
              <div className="flex flex-col items-center justify-center p-8 text-center text-neutral-400 space-y-2">
                <AlertCircle className="w-8 h-8 text-neutral-300" />
                <span className="text-xs font-medium">No uploaded assets found in Media Library.</span>
                <span className="text-[10px]">Please upload assets in the parent Media Library first, or insert a direct URL instead.</span>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 overflow-y-auto pr-1 flex-1 py-1 max-h-[400px]">
                {mediaFiles.map((file, idx) => (
                  <div
                    key={idx}
                    onClick={() => selectMediaAsUrl(file.url)}
                    className="group border border-neutral-100 rounded-xl overflow-hidden cursor-pointer hover:border-[#ff5f00] shadow-2xs hover:shadow-md transition-all p-1.5"
                  >
                    <div className="aspect-square rounded-lg bg-neutral-50 overflow-hidden relative">
                      <img
                        src={file.url}
                        alt={file.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                      />
                    </div>
                    <p className="text-[10px] text-neutral-600 truncate mt-1.5 font-sans font-medium px-0.5">
                      {file.name}
                    </p>
                  </div>
                ))}
              </div>
            )}

            <div className="mt-4 pt-3 border-t border-neutral-100 flex items-center justify-between text-[10px] text-neutral-400">
              <span>Selecting media instantly populates the targets field properties.</span>
              <button
                onClick={() => setPickingTarget(null)}
                className="bg-neutral-100 hover:bg-neutral-200 text-neutral-700 font-bold px-3 py-1 rounded"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Editor Overlay / Editing Workspace */}
      {isEditing && (
        <form onSubmit={handleSaveForm} className="bg-white rounded-3xl border border-neutral-200 shadow-sm p-6 sm:p-8 space-y-6 animate-fade-in">
          
          <div className="flex items-center justify-between border-b pb-4">
            <h3 className="font-display font-black text-lg text-neutral-900 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-[#ff5f00]" />
              {editingId ? "Edit Web Story Configuration Deck" : "Assemble Fresh Google Web Story"}
            </h3>
            <button
              type="button"
              onClick={resetForm}
              className="text-xs font-bold uppercase tracking-wider text-neutral-400 hover:text-neutral-700 underline"
            >
              Cancel Edit
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            
            {/* COLUMN 1: COVER INFO METADATA */}
            <div className="space-y-4">
              <span className="block text-[11px] font-black uppercase text-[#ff5f00] tracking-wider border-b pb-1">
                Step 1: Discover Cover & Publisher Attributes
              </span>

              <div className="space-y-1">
                <label className="block text-xs font-bold text-neutral-700">Story Title (Highly relevant for searches)</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Rare Birds Spotting: Species Monitoring Surveys"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full bg-neutral-50 px-3 py-2.5 rounded-xl border border-neutral-200 text-xs focus:bg-white focus:outline-hidden"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-bold text-neutral-700">Cover Image URL</label>
                <div className="flex gap-2">
                  <input
                    type="url"
                    required
                    placeholder="https://images.unsplash.com/photo-..."
                    value={coverImage}
                    onChange={(e) => setCoverImage(e.target.value)}
                    className="w-full bg-neutral-50 px-3 py-2.5 rounded-xl border border-neutral-200 text-xs focus:bg-white focus:outline-hidden"
                  />
                  <button
                    type="button"
                    onClick={() => setPickingTarget({ type: "cover" })}
                    className="bg-neutral-100 hover:bg-neutral-200 text-neutral-700 text-xs font-semibold px-4 rounded-xl shrink-0 border"
                  >
                    Select Upload 📁
                  </button>
                </div>
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-bold text-neutral-700">Explanatory Narrative / Discover Excerpt</label>
                <textarea
                  placeholder="e.g. Discover how biologists track the ecosystem movements using telemetry nodes, protecting wildlife paths..."
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full bg-neutral-50 px-3 py-2.5 rounded-xl border border-neutral-200 text-xs focus:bg-white focus:outline-hidden"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block text-xs font-bold text-neutral-700">Publisher Name</label>
                  <input
                    type="text"
                    value={publisher}
                    onChange={(e) => setPublisher(e.target.value)}
                    className="w-full bg-neutral-50 px-3 py-2 rounded-xl border border-neutral-200 text-xs focus:bg-white focus:outline-hidden"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-xs font-bold text-neutral-700">Published Date</label>
                  <input
                    type="date"
                    value={publishedDate}
                    onChange={(e) => setPublishedDate(e.target.value)}
                    className="w-full bg-neutral-50 px-3 py-2 rounded-xl border border-neutral-200 text-xs focus:bg-white focus:outline-hidden"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-bold text-neutral-700">Publisher Logo URL</label>
                <input
                  type="text"
                  value={publisherLogo}
                  onChange={(e) => setPublisherLogo(e.target.value)}
                  className="w-full bg-neutral-50 px-3 py-2 rounded-xl border border-neutral-200 text-xs focus:bg-white focus:outline-hidden"
                />
              </div>

            </div>

            {/* COLUMN 2: PAGES SLIDESTACK MANAGER */}
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b pb-1">
                <span className="block text-[11px] font-black uppercase text-[#ff5f00] tracking-wider">
                  Step 2: Interactive Slides Deck ({pages.length})
                </span>
                <button
                  type="button"
                  onClick={handleAddPage}
                  className="text-[10px] font-bold text-emerald-600 hover:text-emerald-700 flex items-center gap-0.5 underline"
                >
                  + Add New Page Slide
                </button>
              </div>

              <div className="space-y-3 max-h-[350px] overflow-y-auto pr-2 py-1">
                {pages.map((p, idx) => (
                  <div key={p.id || idx} className="p-4 bg-neutral-50 rounded-2xl border border-neutral-200 space-y-3 relative group">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] bg-neutral-200 text-neutral-700 font-black px-1.5 py-0.5 rounded-sm">
                        Slide {idx + 1}
                      </span>
                      
                      {/* Page movement / removal widgets */}
                      <div className="flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          type="button"
                          onClick={() => handleMovePage(idx, "up")}
                          disabled={idx === 0}
                          className="p-1 rounded bg-white hover:bg-neutral-100 text-neutral-500 disabled:opacity-40"
                          title="Move Up"
                        >
                          <ChevronUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleMovePage(idx, "down")}
                          disabled={idx === pages.length - 1}
                          className="p-1 rounded bg-white hover:bg-neutral-100 text-neutral-500 disabled:opacity-40"
                          title="Move Down"
                        >
                          <ChevronDown className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeletePage(idx)}
                          className="p-1 rounded bg-white hover:bg-rose-100 text-rose-600 ml-1"
                          title="Delete Page"
                        >
                          <Trash className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="block text-[10px] font-bold text-neutral-500">Image URL</label>
                        <div className="flex gap-1">
                          <input
                            type="text"
                            required
                            placeholder="Page image url"
                            value={p.image}
                            onChange={(e) => handlePageFieldChange(idx, "image", e.target.value)}
                            className="w-full bg-white px-2 py-1.5 rounded-lg border text-[10px] focus:outline-hidden"
                          />
                          <button
                            type="button"
                            onClick={() => setPickingTarget({ type: "page", pageIdx: idx })}
                            className="bg-white border text-[10px] hover:bg-neutral-100 px-2 rounded-lg py-1 flex items-center shrink-0"
                            title="Pick uploaded image"
                          >
                            🎨 Pick
                          </button>
                        </div>
                      </div>

                      <div className="space-y-1">
                        <label className="block text-[10px] font-bold text-neutral-500">Duration (seconds)</label>
                        <input
                          type="number"
                          min={2}
                          max={30}
                          value={p.duration || 5}
                          onChange={(e) => handlePageFieldChange(idx, "duration", parseInt(e.target.value) || 5)}
                          className="w-full bg-white px-2 py-1.5 rounded-lg border text-[10px] focus:outline-hidden"
                        />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="block text-[10px] font-bold text-neutral-500">Slide Headline</label>
                      <input
                        type="text"
                        placeholder="e.g. Restoring Fynbos Canopy"
                        value={p.heading || ""}
                        onChange={(e) => handlePageFieldChange(idx, "heading", e.target.value)}
                        className="w-full bg-white px-2.5 py-1.5 rounded-lg border text-[11px] focus:outline-hidden"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="block text-[10px] font-bold text-neutral-500">Slide Description Description Text</label>
                      <textarea
                        placeholder="Write bullet facts or observations that search index spiders can scan."
                        rows={2}
                        value={p.text || ""}
                        onChange={(e) => handlePageFieldChange(idx, "text", e.target.value)}
                        className="w-full bg-white px-2.5 py-1.5 rounded-lg border text-[11px] focus:outline-hidden"
                      />
                    </div>

                  </div>
                ))}
              </div>

            </div>

          </div>

          <div className="border-t pt-5 flex items-center justify-between">
            <span className="text-[10px] text-neutral-400">Saving registers the story with Google Sitemaps and index updates.</span>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={resetForm}
                className="bg-neutral-100 hover:bg-neutral-200 text-neutral-700 text-xs font-bold px-5 py-2.5 rounded-xl cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="bg-[#ff5f00] hover:bg-[#ff8c00] text-white text-xs font-display font-black uppercase tracking-wider px-6 py-2.5 rounded-xl transition-all cursor-pointer shadow-sm"
              >
                {editingId ? "Apply Modifications" : "Publish to Crawlers"}
              </button>
            </div>
          </div>

        </form>
      )}

      {/* Workspace Listing and Google Discover Auditing Sidebar Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* LIST OF WEB STORIES */}
        <div className="lg:col-span-2 bg-white rounded-3xl border border-neutral-200 p-6 sm:p-8 space-y-6">
          <div className="border-b pb-3 flex items-center justify-between">
            <h3 className="font-display font-black text-sm uppercase tracking-wider text-neutral-900 flex items-center gap-1.5">
              <Layers className="w-4 h-4 text-[#ff5f00]" />
              Index of Published Stories ({stories.length})
            </h3>
            <span className="text-[10px] font-medium text-neutral-400">XML Map Synchronized</span>
          </div>

          {stories.length === 0 ? (
            <div className="text-center p-12 text-neutral-400 space-y-2">
              <AlertCircle className="w-8 h-8 text-neutral-300 mx-auto" />
              <p className="text-xs font-medium">No published stories found.</p>
              <button
                type="button"
                onClick={handleStartCreate}
                className="text-xs text-[#ff5f00] font-bold underline"
              >
                Create your first Web Story now
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {stories.map((story, storyIdx) => (
                <div
                  key={story.id}
                  onClick={() => setActiveAuditIdx(storyIdx)}
                  className={`p-4 rounded-2xl border transition-all flex gap-4 cursor-pointer relative items-center justify-between group ${
                    activeAuditIdx === storyIdx 
                      ? "border-[#ff5f00] bg-neutral-50/75 shadow-2xs" 
                      : "border-neutral-200 bg-white hover:border-neutral-300"
                  }`}
                >
                  <div className="flex gap-4 items-center overflow-hidden">
                    {/* Cover Frame */}
                    <div className="w-12 h-18 rounded-lg overflow-hidden shrink-0 border bg-neutral-50 relative">
                      <img
                        src={story.coverImage}
                        alt="cover"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                      <span className="absolute bottom-1 right-1 bg-black/60 text-[8px] text-white font-bold px-1 rounded-xs">
                        {(story.pages || []).length}p
                      </span>
                    </div>

                    <div className="space-y-1 overflow-hidden">
                      <h4 className="text-xs font-bold text-neutral-900 truncate leading-snug">
                        {story.title}
                      </h4>
                      <p className="text-[10px] text-neutral-400 truncate font-sans">
                        Slug: <span className="text-neutral-500 font-mono">/stories/{story.slug || story.id}</span>
                      </p>
                      
                      <div className="flex items-center gap-3.5 pt-0.5">
                        <span className="text-[10px] text-neutral-400 flex items-center gap-1 font-mono">
                          <Eye className="w-3 h-3 text-[#ffc300]" /> {story.views || 0} views
                        </span>
                        <span className="text-[10px] text-neutral-400 flex items-center gap-1 font-mono">
                          <ThumbsUp className="w-3 h-3 text-emerald-500" /> {story.likes || 0} likes
                        </span>
                        <span className="text-[9px] bg-neutral-100 text-neutral-500 px-1.5 py-0.5 rounded-sm">
                          {story.publishedDate}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Actions Buttons */}
                  <div className="flex items-center gap-2 shrink-0 relative z-10 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      type="button"
                      onClick={() => onOpenPreview(story)}
                      className="p-1.5 rounded-lg bg-neutral-100 hover:bg-[#ffc300]/20 text-neutral-700 hover:text-neutral-950 text-[10px] font-bold flex items-center gap-0.5 cursor-pointer"
                      title="Launch Player Preview"
                    >
                      Preview
                    </button>
                    <button
                      type="button"
                      onClick={() => handleStartEdit(story)}
                      className="p-1.5 rounded-lg bg-neutral-100 hover:bg-[#ff5f00]/10 text-neutral-500 hover:text-[#ff5f00] cursor-pointer"
                      title="Edit Configurations"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteStory(story.id)}
                      className="p-1.5 rounded-lg bg-neutral-100 hover:bg-rose-100 text-neutral-400 hover:text-rose-600 cursor-pointer"
                      title="Delete Story Permanently"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {activeAuditIdx === storyIdx && (
                    <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-[#ff5f00] rounded-r-md" />
                  )}

                </div>
              ))}
            </div>
          )}
        </div>

        {/* GOOGLE DISCOVER AUDITOR & SCORECARD */}
        <div className="bg-gradient-to-br from-neutral-50 to-neutral-100 rounded-3xl border border-neutral-200 p-6 sm:p-8 space-y-6">
          <div className="border-b border-neutral-200/60 pb-3 flex items-center gap-2">
            <Smartphone className="w-4 h-4 text-[#ff5f00]" />
            <h3 className="font-display font-black text-sm uppercase tracking-wider text-neutral-900">
              Discover SEO Audit Score
            </h3>
          </div>

          {activeAuditStory ? (
            <div className="space-y-6">
              
              <div className="text-center space-y-2 p-4 bg-white rounded-2xl border border-neutral-200/80 shadow-2xs">
                <p className="text-[10px] uppercase font-bold text-neutral-400">Discover Crawl Index Index Status</p>
                
                {/* Score Dial */}
                <div className="relative w-24 h-24 mx-auto flex items-center justify-center">
                  <svg className="w-full h-full transform -rotate-90">
                    <circle
                      cx="48"
                      cy="48"
                      r="40"
                      stroke="#f3f4f6"
                      strokeWidth="8"
                      fill="transparent"
                    />
                    <circle
                      cx="48"
                      cy="48"
                      r="40"
                      stroke={auditInfo.score > 80 ? "#10b981" : auditInfo.score > 50 ? "#f59e0b" : "#ef4444"}
                      strokeWidth="8"
                      strokeDasharray={251.2}
                      strokeDashoffset={251.2 - (251.2 * auditInfo.score) / 100}
                      fill="transparent"
                      strokeLinecap="round"
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-2xl font-mono font-black">{auditInfo.score}%</span>
                    <span className="text-[8px] font-bold text-neutral-400">READY</span>
                  </div>
                </div>

                <div className="pt-1.5">
                  <h4 className="text-xs font-bold text-neutral-900 truncate max-w-full">
                    {activeAuditStory.title}
                  </h4>
                  <p className="text-[9px] text-[#ff5f00] font-bold font-mono">
                    {auditInfo.score === 100 ? "Valid AMP Metadata" : "Requires Minor Tweaking"}
                  </p>
                </div>
              </div>

              {/* Rules Checklist */}
              <div className="space-y-4">
                <span className="block text-[10px] font-black uppercase text-neutral-500 tracking-wider">
                  Crawl Audit Checklist:
                </span>
                <div className="space-y-2.5 max-h-[300px] overflow-y-auto pr-1">
                  {auditInfo.items.map((item, idx) => (
                    <div key={idx} className="space-y-1 p-2 bg-white rounded-xl border border-neutral-200/60">
                      <div className="flex items-start gap-2">
                        {item.passed ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-500 mt-0.5 shrink-0" />
                        ) : (
                          <AlertCircle className="w-4 h-4 text-[#ff5f00] mt-0.5 shrink-0" />
                        )}
                        <span className="text-[11px] font-bold text-neutral-800 leading-snug">
                          {item.rule}
                        </span>
                      </div>
                      {!item.passed && (
                        <p className="text-[9px] text-neutral-500 leading-snug font-medium pl-6">
                          Suggestion: {item.tip}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>

            </div>
          ) : (
            <div className="text-center p-8 text-neutral-400 text-xs">
              Select or publish a story to analyze search engine sitemaps indexing status.
            </div>
          )}

        </div>

      </div>

    </div>
  );
};
