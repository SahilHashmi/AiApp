import React, { useState, useEffect, useRef } from "react";
import { WebStory, WebStoryPage } from "../types";
import { X, Play, Pause, ChevronLeft, ChevronRight, ThumbsUp, Eye, Calendar, Sparkles, Share2 } from "lucide-react";

interface WebStoryPlayerProps {
  story: WebStory | null;
  onClose: () => void;
  onLikeUpdate?: (storyId: string, newLikes: number) => void;
}

export const WebStoryPlayer: React.FC<WebStoryPlayerProps> = ({
  story,
  onClose,
  onLikeUpdate,
}) => {
  if (!story) return null;

  const [activeIndex, setActiveIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [progress, setProgress] = useState(0);
  const [hasLiked, setHasLiked] = useState(false);
  const [localLikes, setLocalLikes] = useState(story.likes || 0);

  const progressInterval = useRef<NodeJS.Timeout | null>(null);
  const startTime = useRef<number>(Date.now());
  const elapsedBeforePause = useRef<number>(0);

  const pages = story.pages || [];
  const activePage: WebStoryPage | undefined = pages[activeIndex];
  const slideDurationMs = (activePage?.duration || 5) * 1000;

  // Track initial story views
  useEffect(() => {
    setActiveIndex(0);
    setIsPlaying(true);
    setProgress(0);
    elapsedBeforePause.current = 0;
    setHasLiked(false);
    setLocalLikes(story.likes || 0);

    // Register view count on backend
    fetch(`/api/stories/${story.id}/view`, { method: "POST" })
      .then((r) => r.json())
      .then((data) => {
        if (data.success && data.views && story.views !== undefined) {
          story.views = data.views;
        }
      })
      .catch((e) => console.error("Could not register story view metric", e));
  }, [story]);

  // Handle progress ticking
  useEffect(() => {
    if (progressInterval.current) {
      clearInterval(progressInterval.current);
    }

    if (!isPlaying || !activePage) return;

    const intervalTime = 100; // Tick every 100ms
    startTime.current = Date.now() - elapsedBeforePause.current;

    progressInterval.current = setInterval(() => {
      const elapsed = Date.now() - startTime.current;
      const pct = Math.min((elapsed / slideDurationMs) * 100, 100);
      setProgress(pct);

      if (pct >= 100) {
        clearInterval(progressInterval.current!);
        handleNext();
      }
    }, intervalTime);

    return () => {
      if (progressInterval.current) {
        clearInterval(progressInterval.current);
      }
    };
  }, [activeIndex, isPlaying, slideDurationMs]);

  const handleNext = () => {
    elapsedBeforePause.current = 0;
    setProgress(0);
    if (activeIndex < pages.length - 1) {
      setActiveIndex((prev) => prev + 1);
    } else {
      // Loop back or close
      onClose();
    }
  };

  const handlePrev = () => {
    elapsedBeforePause.current = 0;
    setProgress(0);
    if (activeIndex > 0) {
      setActiveIndex((prev) => prev - 1);
    } else {
      // Restart current
      setActiveIndex(0);
    }
  };

  const togglePlay = () => {
    if (isPlaying) {
      // Pause
      elapsedBeforePause.current = Date.now() - startTime.current;
    } else {
      // Resume
      startTime.current = Date.now() - elapsedBeforePause.current;
    }
    setIsPlaying(!isPlaying);
  };

  const handleLike = async () => {
    if (hasLiked) return;
    try {
      const res = await fetch(`/api/stories/${story.id}/like`, { method: "POST" });
      if (res.ok) {
        const data = await res.json();
        if (data.success) {
          setLocalLikes(data.likes);
          setHasLiked(true);
          if (onLikeUpdate) {
            onLikeUpdate(story.id, data.likes);
          }
        }
      }
    } catch (e) {
      console.error("Failed to like story", e);
    }
  };

  const handleShare = () => {
    const shareUrl = `${window.location.origin}/stories/${story.slug || story.id}`;
    navigator.clipboard.writeText(shareUrl)
      .then(() => alert("Story SEO Link copied to clipboard! Share it on Google Discover."))
      .catch((e) => console.error(e));
  };

  return (
    <div className="fixed inset-0 bg-neutral-950/95 backdrop-blur-md z-50 flex items-center justify-center p-0 sm:p-4 select-none">
      {/* Immersive Mobile-framed container */}
      <div className="relative w-full max-w-lg aspect-[9/16] sm:rounded-3xl overflow-hidden shadow-2xl bg-neutral-900 border border-neutral-800 flex flex-col justify-between h-full max-h-[100dvh]">
        
        {/* Progress indicators */}
        <div className="absolute top-3 left-3 right-3 z-30 flex gap-1.5 px-1.5">
          {pages.map((p, idx) => {
            let widthPct = 0;
            if (idx < activeIndex) widthPct = 100;
            else if (idx === activeIndex) widthPct = progress;

            return (
              <div key={p.id || idx} className="h-1 flex-1 bg-white/20 rounded-full overflow-hidden">
                <div
                  className="h-full bg-white transition-all duration-100 ease-linear"
                  style={{ width: `${widthPct}%` }}
                />
              </div>
            );
          })}
        </div>

        {/* Top bar (Publisher information and media controls) */}
        <div className="absolute top-7 left-3 right-3 z-30 flex items-center justify-between px-1.5 bg-gradient-to-b from-black/80 to-transparent pt-2 pb-6">
          <div className="flex items-center gap-2.5">
            <img
              src={story.publisherLogo || "https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&w=40&h=40"}
              alt="Publisher Logo"
              referrerPolicy="no-referrer"
              className="w-8 h-8 rounded-full border border-white/20 object-cover"
            />
            <div>
              <p className="text-white text-xs font-bold leading-tight drop-shadow-md">
                {story.publisher || "Shrawan Effects Flora"}
              </p>
              <div className="flex items-center gap-1.5 text-white/70 text-[10px]">
                <Calendar className="w-2.5 h-2.5" />
                <span>{story.publishedDate || "2026-06-01"}</span>
              </div>
            </div>
          </div>

          {/* Controls */}
          <div className="flex items-center gap-2">
            <button
              onClick={togglePlay}
              className="p-1.5 rounded-full bg-black/40 hover:bg-black/60 text-white/90 transition-colors cursor-pointer"
              title={isPlaying ? "Pause" : "Play"}
            >
              {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            </button>
            <button
              onClick={handleShare}
              className="p-1.5 rounded-full bg-black/40 hover:bg-black/60 text-white/90 transition-colors cursor-pointer"
              title="Copy Story Link"
            >
              <Share2 className="w-4 h-4" />
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded-full bg-black/40 hover:bg-black/60 text-white/90 transition-colors cursor-pointer"
              title="Close Player"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Visual Page content - Object Cover */}
        <div className="relative flex-1 w-full h-full overflow-hidden">
          {activePage ? (
            <div className="absolute inset-0 w-full h-full animate-fade-in">
              <img
                src={activePage.image}
                alt={activePage.heading || "Story Image"}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover select-none"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/35 to-black/30 z-10" />

              {/* Tap Zones for quick navigation */}
              <div className="absolute inset-y-16 left-0 w-1/4 z-20 cursor-w-resize" onClick={handlePrev} />
              <div className="absolute inset-y-16 right-0 w-1/4 z-20 cursor-e-resize" onClick={handleNext} />

              {/* Text Slide Cover Text Overlay with Premium Styling */}
              <div className="absolute bottom-24 left-6 right-6 z-20 text-white space-y-3">
                <span className="inline-flex items-center gap-1 bg-[#ff5f00] text-xs font-black uppercase px-2 py-1 rounded-sm tracking-wider">
                  <Sparkles className="w-3 h-3 text-[#ffc300]" />
                  Section {activeIndex + 1}
                </span>
                {activePage.heading && (
                  <h3 className="text-2xl font-display font-black leading-tight tracking-tight text-white drop-shadow-md">
                    {activePage.heading}
                  </h3>
                )}
                {activePage.text && (
                  <p className="text-sm font-sans font-medium text-neutral-200 leading-relaxed drop-shadow-sm select-text">
                    {activePage.text}
                  </p>
                )}
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center text-center h-full text-white p-6">
              <Sparkles className="w-12 h-12 text-[#ff5f00] mb-4 animate-bounce" />
              <h3 className="text-xl font-bold">No Pages in this Story</h3>
              <p className="text-neutral-400 text-sm mt-1">Please add slides in the admin Web Stories workspace.</p>
            </div>
          )}
        </div>

        {/* Bottom Interactive Dashboard Bar */}
        <div className="bg-neutral-950/90 border-t border-neutral-800 p-4 shrink-0 flex items-center justify-between z-30">
          <div className="flex items-center gap-4 text-neutral-300">
            <div className="flex items-center gap-1.5" title="Impressions from search & cards">
              <Eye className="w-4 h-4 text-[#ffc300]" />
              <span className="text-xs font-mono font-bold">{(story.views || 0) + 1}</span>
            </div>
            <button
              onClick={handleLike}
              disabled={hasLiked}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full transition-all cursor-pointer ${
                hasLiked 
                  ? "bg-emerald-500/10 text-emerald-400 font-bold" 
                  : "bg-neutral-800 hover:bg-neutral-700 hover:text-white"
              }`}
            >
              <ThumbsUp className={`w-4 h-4 ${hasLiked ? "fill-emerald-400 text-emerald-400" : ""}`} />
              <span className="text-xs font-semibold">{localLikes}</span>
            </button>
          </div>

          <div className="text-[10px] text-neutral-400 font-medium tracking-wide">
            Powered by <span className="text-[#ff5f00] font-bold">Google Discover AMP</span>
          </div>
        </div>

        {/* Side Chevrons on wider desktop screens (hidden on mobile) */}
        <button
          onClick={handlePrev}
          className="absolute left-[-50px] top-1/2 -translate-y-1/2 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-opacity hidden sm:flex items-center justify-center cursor-pointer"
          title="Previous Page"
        >
          <ChevronLeft className="w-6 h-6" />
        </button>
        <button
          onClick={handleNext}
          className="absolute right-[-50px] top-1/2 -translate-y-1/2 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-opacity hidden sm:flex items-center justify-center cursor-pointer"
          title="Next Page"
        >
          <ChevronRight className="w-6 h-6" />
        </button>

      </div>
    </div>
  );
};
