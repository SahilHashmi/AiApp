import React, { useState } from "react";
import { BlogPost, Project, Category } from "../types";
import { Sliders, CheckCircle2, AlertCircle, Info, ChevronDown, ChevronUp, Sparkles, HelpCircle, FileText, Globe, Layers } from "lucide-react";

// Types
export interface ChecklistItem {
  id: string;
  label: string;
  passed: boolean;
  hint: string;
  scoreValue: number;
}

export interface AuditResult {
  score: number;
  items: ChecklistItem[];
}

// 1. Post score calculator
export const calculatePostSEO = (post: {
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  coverImage: string;
  coverAlt: string;
  category: string;
  metaTitle: string;
  metaDescription: string;
}, linksSummary?: { incomingCount: number; outgoingCount: number; isOrphan: boolean }): AuditResult => {
  const items: ChecklistItem[] = [];

  // Title check
  const titleLen = post.title.trim().length;
  items.push({
    id: "post-title",
    label: "Core Article Title Presence",
    passed: titleLen > 0,
    hint: "Provide an eye-catching title for readers and crawlers.",
    scoreValue: 10,
  });

  items.push({
    id: "post-title-opt",
    label: "Search Engine Title Length (10-60 Chars)",
    passed: titleLen >= 10 && titleLen <= 60,
    hint: `Current length: ${titleLen} chars. Optimal is between 10 and 60.`,
    scoreValue: 15,
  });

  // Slug lowercase alphanumeric check
  const slugTrimmed = post.slug.trim();
  const slugValid = slugTrimmed.length > 0 && /^[a-z0-9]+(-[a-z0-9]+)*$/.test(slugTrimmed);
  items.push({
    id: "post-slug",
    label: "Clean XML URL Slug Formatting",
    passed: slugValid,
    hint: "Slug must be lowercase alphanumeric with hyphens, preventing duplicate links.",
    scoreValue: 10,
  });

  // Excerpt length
  const excerptLen = post.excerpt.trim().length;
  items.push({
    id: "post-excerpt",
    label: "Short Excerpt Description Prefilled",
    passed: excerptLen > 15,
    hint: `Current length: ${excerptLen} chars. Include a short intro of at least 15 characters.`,
    scoreValue: 10,
  });

  // Custom Meta Title
  const metaTitleLen = post.metaTitle.trim().length;
  items.push({
    id: "post-metatitle",
    label: "Dedicated Custom SEO Page Title",
    passed: metaTitleLen >= 10,
    hint: `Current length: ${metaTitleLen} chars. Optimal SEO page titles are >10 characters.`,
    scoreValue: 15,
  });

  // Custom Meta Description
  const metaDescLen = post.metaDescription.trim().length;
  items.push({
    id: "post-metadesc",
    label: "Optimized Meta Snippet (50-160 Chars)",
    passed: metaDescLen >= 50 && metaDescLen <= 160,
    hint: `Current: ${metaDescLen} characters. Optimal description block avoids truncate cuts in search engine results.`,
    scoreValue: 15,
  });

  // Cover image alt text presence (Mandatory checklist!)
  const altTextLen = (post.coverAlt || "").trim().length;
  items.push({
    id: "post-alt",
    label: "Image Accessibility (Alt Text Attribute)",
    passed: altTextLen >= 10,
    hint: `Current: ${altTextLen} chars. Describe the cover photo context for screenreaders and image bots (min 10 chars).`,
    scoreValue: 15,
  });

  // Content word count check
  const textContent = post.content.replace(/<[^>]*>/g, " ");
  const wordCount = textContent.trim().split(/\s+/).filter(Boolean).length;
  items.push({
    id: "post-length",
    label: "Technical Copy Depth (>150 Words)",
    passed: wordCount >= 150,
    hint: `Current: ~${wordCount} words. High-value publications usually exceed 150 words.`,
    scoreValue: 10,
  });

  // Yoast SEO Link Analysis
  if (linksSummary) {
    items.push({
      id: "link-outgoing",
      label: "Yoast SEO: Outgoing Internal Links",
      passed: linksSummary.outgoingCount > 0,
      hint: linksSummary.outgoingCount > 0 
        ? `Great job! You have added ${linksSummary.outgoingCount} outgoing internal link(s) to this post.` 
        : "No outgoing internal links found. Link to other relevant articles or categories to build a healthy site structure.",
      scoreValue: 15,
    });

    items.push({
      id: "link-incoming",
      label: "Yoast SEO: Incoming Links (Orphan Status)",
      passed: !linksSummary.isOrphan,
      hint: !linksSummary.isOrphan 
        ? `Beautiful! This post has ${linksSummary.incomingCount} incoming link(s) pointing to it from elsewhere.` 
        : "Orphaned Content Warning: No other page or post points to this article. Create links to it from your pages or other posts.",
      scoreValue: 15,
    });
  }

  const totalPointsMax = items.reduce((sum, item) => sum + item.scoreValue, 0);
  const earnedPoints = items.filter((i) => i.passed).reduce((sum, item) => sum + item.scoreValue, 0);
  const score = Math.round((earnedPoints / totalPointsMax) * 100);

  return { score, items };
};

// 2. Project score calculator
export const calculateProjectSEO = (project: {
  title: string;
  description: string;
  image: string;
  imageAlt: string;
  category: string;
}, linksSummary?: { incomingCount: number; outgoingCount: number; isOrphan: boolean }): AuditResult => {
  const items: ChecklistItem[] = [];

  const titleLen = project.title.trim().length;
  items.push({
    id: "prj-title",
    label: "Showcase Project Title Presence",
    passed: titleLen >= 5,
    hint: `Current length: ${titleLen} chars. Needs at least 5 letters.`,
    scoreValue: 20,
  });

  const descWords = project.description.trim().split(/\s+/).filter(Boolean).length;
  items.push({
    id: "prj-desc",
    label: "Program Scope Description Clarity",
    passed: descWords >= 20,
    hint: `Current length: ~${descWords} words. Detailed program copy enhances thematic indexing (min 20 words).`,
    scoreValue: 30,
  });

  const altLen = (project.imageAlt || "").trim().length;
  items.push({
    id: "prj-alt",
    label: "Showcase Image Alt Accessibility Tag",
    passed: altLen >= 12,
    hint: `Current alt length: ${altLen} chars. An explanatory alt tag of at least 12 chars is required to pass.`,
    scoreValue: 30,
  });

  const imgOk = project.image.trim().startsWith("http");
  items.push({
    id: "prj-img",
    label: "Valid Asset Illustration URL Link",
    passed: imgOk,
    hint: "Provide an eye-safe URL link to Unsplash or internal ecological observation libraries.",
    scoreValue: 20,
  });

  // Yoast SEO Link Analysis
  if (linksSummary) {
    items.push({
      id: "link-outgoing",
      label: "Yoast SEO: Outgoing Internal Links",
      passed: linksSummary.outgoingCount > 0,
      hint: linksSummary.outgoingCount > 0 
        ? `Great! You have ${linksSummary.outgoingCount} outgoing link(s) inside this project description.` 
        : "No outgoing links. Boost credibility by linking to other research portals or relative pages.",
      scoreValue: 15,
    });

    items.push({
      id: "link-incoming",
      label: "Yoast SEO: Incoming Links (Orphan Status)",
      passed: !linksSummary.isOrphan,
      hint: !linksSummary.isOrphan 
        ? `Excellent! This project has ${linksSummary.incomingCount} incoming links pointing to it.` 
        : "Orphaned Project Check: No other node points to this showcase template. Link to it from a blog or page to allow indexation.",
      scoreValue: 15,
    });
  }

  const totalPointsMax = items.reduce((sum, item) => sum + item.scoreValue, 0);
  const earnedPoints = items.filter((i) => i.passed).reduce((sum, item) => sum + item.scoreValue, 0);
  const score = Math.round((earnedPoints / totalPointsMax) * 100);

  return { score, items };
};

// 3. Page content score calculator
export const calculatePageSEO = (pageKey: string, content: string, linksSummary?: { incomingCount: number; outgoingCount: number; isOrphan: boolean }): AuditResult => {
  const items: ChecklistItem[] = [];

  const size = (content || "").trim().length;
  items.push({
    id: "page-size",
    label: "Structural Core HTML File Weight",
    passed: size > 250,
    hint: `Current page weight: ${size} chars. Pages require structured layouts (min 250 chars).`,
    scoreValue: 30,
  });

  // HTML tag semantic verification
  const hTagsCount = (content.match(/<h[123]/gi) || []).length;
  items.push({
    id: "page-headings",
    label: "Semantic Indexing Headers (H1, H2 or H3 structures)",
    passed: hTagsCount >= 2,
    hint: `Current headers: ${hTagsCount}. Use semantic sections to improve search navigation hierarchies.`,
    scoreValue: 30,
  });

  const imageTags = (content.match(/<img/gi) || []).length;
  const imageAltTags = (content.match(/alt="[^"]+"/gi) || []).length;
  const imagesFullyDescribed = imageTags === 0 || imageAltTags >= imageTags;
  items.push({
    id: "page-images-alt",
    label: "Integrated Asset Alt Code Verification",
    passed: imagesFullyDescribed,
    hint: `${imageTags} images found, ${imageAltTags} matches have Alt tags. Ensure every inline raw img markup maintains the 'alt=\"...\"' description attribute.`,
    scoreValue: 40,
  });

  // Yoast SEO Link Analysis
  if (linksSummary) {
    items.push({
      id: "link-outgoing",
      label: "Yoast SEO: Outgoing Internal Links",
      passed: linksSummary.outgoingCount > 0,
      hint: linksSummary.outgoingCount > 0 
        ? `Superb! Your page has ${linksSummary.outgoingCount} dynamic links connecting readers to other sections.` 
        : "No outgoing internal links. Build connectivity by linking to services or posts in your content.",
      scoreValue: 15,
    });

    items.push({
      id: "link-incoming",
      label: "Yoast SEO: Incoming Links (Orphan Status)",
      passed: !linksSummary.isOrphan,
      hint: !linksSummary.isOrphan 
        ? `Great! This page has ${linksSummary.incomingCount} incoming links pointing to it.` 
        : "Orphaned Page: No other page or article links to this section. Link to it from the homepage or navigation widgets.",
      scoreValue: 15,
    });
  }

  const totalPointsMax = items.reduce((sum, item) => sum + item.scoreValue, 0);
  const earnedPoints = items.filter((i) => i.passed).reduce((sum, item) => sum + item.scoreValue, 0);
  const score = Math.round((earnedPoints / totalPointsMax) * 100);

  return { score, items };
};

// 4. Interactive Checklist Component
interface RealTimeSEOChecklistProps {
  score: number;
  items: ChecklistItem[];
  title?: string;
  compact?: boolean;
}

export const RealTimeSEOChecklist: React.FC<RealTimeSEOChecklistProps> = ({
  score,
  items,
  title = "Real-time Metadata Optimizer Checklist",
  compact = false,
}) => {
  const [expanded, setExpanded] = useState(!compact);

  // Score coloring
  const getScoreColor = (val: number) => {
    if (val >= 90) return "text-green-500 bg-green-500/10 border-green-200 dark:border-green-800/40";
    if (val >= 70) return "text-amber-500 bg-amber-500/10 border-amber-200 dark:border-amber-800/40";
    return "text-red-500 bg-red-500/10 border-red-200 dark:border-red-800/40";
  };

  const getScoreBgClass = (val: number) => {
    if (val >= 90) return "bg-green-600";
    if (val >= 70) return "bg-amber-500";
    return "bg-red-600";
  };

  return (
    <div className="bg-neutral-900 border border-neutral-800 rounded-xl overflow-hidden text-neutral-250 text-xs font-medium font-sans">
      {/* Header element */}
      <div 
        onClick={() => setExpanded(!expanded)}
        className="p-4 bg-neutral-950/40 flex items-center justify-between cursor-pointer hover:bg-neutral-950/60 transition-all select-none"
      >
        <div className="flex items-center gap-2">
          <Sliders className="h-4 w-4 text-brand-orange animate-pulse" />
          <div>
            <h4 className="font-display font-black text-white text-xs uppercase tracking-wider">{title}</h4>
            <p className="text-[10px] text-neutral-400">Mainhead index evaluation & technical completeness validator</p>
          </div>
        </div>
        
        <div className="flex items-center gap-3">
          {/* Progress circle or score bar */}
          <div className={`px-2.5 py-1 rounded-md text-xs font-black flex items-center gap-1.5 border ${getScoreColor(score)}`}>
            <span>SEO Score:</span>
            <span className="text-sm font-mono">{score}%</span>
          </div>
          {expanded ? <ChevronUp className="h-4 w-4 text-neutral-400" /> : <ChevronDown className="h-4 w-4 text-neutral-400" />}
        </div>
      </div>

      {expanded && (
        <div className="p-4 border-t border-neutral-800 space-y-4">
          {/* Progress bar visualizer */}
          <div className="space-y-1">
            <div className="flex justify-between text-[10px] font-bold uppercase tracking-wider text-neutral-400">
              <span>Overall SEO Health</span>
              <span className="font-mono">{score}% / 100%</span>
            </div>
            <div className="w-full bg-neutral-800 h-2 rounded-full overflow-hidden">
              <div 
                className={`h-full transition-all duration-300 ${getScoreBgClass(score)}`}
                style={{ width: `${score}%` }}
              />
            </div>
          </div>

          {/* Table index criteria */}
          <div className="space-y-2 border-t border-neutral-800/50 pt-3">
            {items.map((item) => (
              <div 
                key={item.id} 
                className={`p-2.5 rounded-lg border transition-colors ${
                  item.passed 
                    ? "bg-green-950/10 border-green-900/30 text-neutral-300" 
                    : "bg-red-950/10 border-red-900/20 text-neutral-300"
                }`}
              >
                <div className="flex items-start gap-2.5">
                  {item.passed ? (
                    <CheckCircle2 className="h-4 w-4 text-green-500 shrink-0 mt-0.5" />
                  ) : (
                    <AlertCircle className="h-4 w-4 text-red-500 shrink-0 mt-0.5" />
                  )}
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-white text-xs leading-none">{item.label}</span>
                      <span className={`text-[8px] px-1.5 py-0.5 rounded font-mono font-black ${item.passed ? "bg-green-900/30 text-green-400" : "bg-red-900/30 text-red-400"}`}>
                        {item.passed ? `+${item.scoreValue} Passed` : `+${item.scoreValue} Pending`}
                      </span>
                    </div>
                    <p className="text-[10px] text-neutral-400 leading-relaxed font-sans mt-1">
                      {item.hint}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="bg-neutral-950/30 rounded-lg p-3 text-[10px] text-neutral-400 flex items-start gap-2 border border-neutral-800/40">
            <Sparkles className="h-3.5 w-3.5 text-[#ffd400] shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              <strong>Professional Tip:</strong> Maximizing compliance ensures premium rankings, richer search summaries (snippets), and lowers duplicate index content penalization on major research database aggregators.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
