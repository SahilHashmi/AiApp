import React, { useState, useRef } from "react";
import { 
  Upload, 
  Trash2, 
  Copy, 
  Check, 
  File, 
  Image as ImageIcon, 
  Video as VideoIcon, 
  Music as MusicIcon, 
  FileText, 
  ExternalLink,
  Search,
  Eye
} from "lucide-react";

interface MediaItem {
  name: string;
  url: string;
  size: number;
  type: string;
  createdAt: string;
}

interface MediaLibraryViewProps {
  mediaList: MediaItem[];
  loadingMedia: boolean;
  onUpload: (file: File) => void;
  onDelete: (name: string) => void;
  mediaFilter: string;
  onSetFilter: (filter: string) => void;
  triggerToast: (msg: string) => void;
  isAdmin?: boolean;
}

export const MediaLibraryView: React.FC<MediaLibraryViewProps> = ({
  mediaList,
  loadingMedia,
  onUpload,
  onDelete,
  mediaFilter,
  onSetFilter,
  triggerToast,
  isAdmin = false
}) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [copiedIndex, setCopiedIndex] = useState<string | null>(null);
  const [lightboxItem, setLightboxItem] = useState<MediaItem | null>(null);

  // File size formatter
  const formatBytes = (bytes: number, decimals = 2) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + " " + sizes[i];
  };

  // Drag handlers
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      onUpload(file);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      onUpload(file);
    }
  };

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(id);
    triggerToast("Link successfully copied to clipboard!");
    setTimeout(() => {
      setCopiedIndex(null);
    }, 2000);
  };

  // Filter & Search computation
  const filteredMedia = mediaList.filter(item => {
    const matchesFilter = mediaFilter === "all" || item.type === mediaFilter;
    const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  return (
    <div className="space-y-6 text-neutral-800 dark:text-neutral-100 animate-fade-in" id="media-library-panel">
      {/* Media Header */}
      <div className="bg-[#fcfcfa] dark:bg-[#1a1b18] p-6 rounded-3xl border border-neutral-150 dark:border-neutral-850 shadow-xs text-left">
        <h2 className="font-display font-black text-xl uppercase tracking-wider text-neutral-900 dark:text-white mb-2">
          Administrator Media Directory
        </h2>
        <p className="text-sm text-neutral-500 dark:text-neutral-400">
          Upload and organize cover photos, conservation videos, ambient soundtracks, or technical PDF reports. Copy paths directly to inject into articles, projects, or app branding settings.
        </p>
      </div>

      {/* Upload Zone & Filter Toolbar */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Upload Block */}
        <div className="lg:col-span-1">
          <div
            id="drag-and-drop-container"
            onDragEnter={handleDrag}
            onDragOver={handleDrag}
            onDragLeave={handleDrag}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`h-full min-h-[220px] bg-white dark:bg-[#1f201d] border-2 border-dashed rounded-3xl p-6 transition-all duration-300 flex flex-col items-center justify-center text-center cursor-pointer relative select-none group ${
              dragActive 
                ? "border-[#ff5f00] bg-orange-50/20 dark:bg-[#ff5f00]/5 scale-102"
                : "border-neutral-200 dark:border-neutral-800 hover:border-[#ff5f00] hover:bg-neutral-50 dark:hover:bg-[#1a1b18]"
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              onChange={handleFileChange}
              className="hidden"
              accept="*/*"
            />
            
            <div className="bg-orange-50 dark:bg-orange-950/20 text-[#ff5f00] h-12 w-12 rounded-full flex items-center justify-center mb-4 transition-transform group-hover:scale-110">
              <Upload className="h-6 w-6" />
            </div>

            <span className="font-bold text-sm text-neutral-800 dark:text-neutral-200 block mb-1">
              Drag & drop any asset here
            </span>
            <span className="text-xs text-neutral-400 dark:text-neutral-500 block max-w-xs px-2">
              Supports photos, MP4 videos, MP3 music files, or PDFs up to 100MB. Or <span className="text-[#ff5f00] font-semibold underline">browse system files</span>.
            </span>

            {loadingMedia && (
              <div className="absolute inset-0 bg-white/80 dark:bg-[#1a1b18]/80 backdrop-blur-xs rounded-3xl flex flex-col items-center justify-center space-y-3 z-10">
                <div className="animate-spin rounded-full h-8 w-8 border-3 border-transparent border-t-[#ff5f00] border-r-[#ff5f00]" />
                <span className="text-xs font-bold text-neutral-600 dark:text-neutral-400 tracking-wider uppercase">Processing upload...</span>
              </div>
            )}
          </div>
        </div>

        {/* Filters and Search box */}
        <div className="lg:col-span-2 bg-white dark:bg-[#1f201d] p-6 rounded-3xl border border-neutral-150 dark:border-neutral-850 flex flex-col justify-between space-y-4 text-left">
          <div className="space-y-3">
            <span className="block text-xs uppercase font-extrabold text-[#ff5f00] tracking-wider">Search & Filtration</span>
            
            {/* Search Input */}
            <div className="relative">
              <Search className="absolute left-3.5 top-3 h-4 w-4 text-neutral-400" />
              <input
                type="text"
                placeholder="Lookup files by name..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-neutral-50 dark:bg-[#1a1b18] border border-neutral-200 dark:border-neutral-800 rounded-xl focus:outline-hidden focus:ring-1 focus:ring-[#ff5f00] focus:border-[#ff5f00] text-sm font-medium transition-all"
              />
            </div>

            {/* Filter Pills */}
            <div className="flex flex-wrap gap-1.5 pt-2">
              {[
                { label: "All Assets", value: "all" },
                { label: "Images", value: "image" },
                { label: "Videos", value: "video" },
                { label: "Audio", value: "audio" },
                { label: "Documents", value: "document" },
                { label: "Other", value: "other" }
              ].map(pill => {
                const count = pill.value === "all" 
                  ? mediaList.length 
                  : mediaList.filter(m => m.type === pill.value).length;

                return (
                  <button
                    key={pill.value}
                    type="button"
                    onClick={() => onSetFilter(pill.value)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition cursor-pointer select-none ${
                      mediaFilter === pill.value
                        ? "bg-[#ff5f00] text-white"
                        : "bg-neutral-100 text-neutral-500 hover:bg-neutral-200 dark:bg-neutral-850 dark:text-neutral-400 dark:hover:bg-neutral-800"
                    }`}
                  >
                    {pill.label} ({count})
                  </button>
                );
              })}
            </div>
          </div>

          <div className="text-xs text-neutral-400 dark:text-neutral-500 pt-3 border-t border-neutral-100 dark:border-neutral-850/50 flex flex-wrap justify-between items-center gap-2">
            <span>Showing {filteredMedia.length} of {mediaList.length} files matching current configuration.</span>
            <button
              onClick={() => { setSearchTerm(""); onSetFilter("all"); }}
              className="text-[#ff5f00] font-bold hover:underline"
            >
              Reset Filters
            </button>
          </div>
        </div>
      </div>

      {/* Media Files Table / Grid */}
      {filteredMedia.length === 0 ? (
        <div className="bg-white dark:bg-[#1f201d] rounded-3xl border border-neutral-150 dark:border-neutral-850 p-16 text-center shadow-xs">
          <File className="h-10 w-10 text-neutral-300 dark:text-neutral-700 mx-auto mb-3" />
          <h3 className="font-bold text-base text-neutral-850 dark:text-neutral-200 mb-1">
            {searchTerm || mediaFilter !== "all" ? "No materials found matching criteria" : "Your asset library is currently empty"}
          </h3>
          <p className="text-xs text-neutral-400 dark:text-neutral-500 max-w-sm mx-auto">
            {searchTerm || mediaFilter !== "all" 
              ? "Try altering your key terms or switching back to the 'All Assets' general category filter." 
              : "Drag high-resolution pictures or biological videos into the target box above to register your first custom asset."}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredMedia.map(item => {
            const relativePath = item.url;
            const absoluteUrl = window.location.origin + item.url;
            
            return (
              <div 
                key={item.name}
                className="bg-white dark:bg-[#1f201d] rounded-2xl border border-neutral-200 dark:border-neutral-850 flex flex-col overflow-hidden group shadow-xs hover:shadow-md hover:border-neutral-350 dark:hover:border-neutral-700 transition-all duration-300"
              >
                {/* Media Preview Box */}
                <div className="h-44 bg-neutral-50 dark:bg-[#161715] flex items-center justify-center relative overflow-hidden group/preview border-b border-neutral-100 dark:border-neutral-850">
                  
                  {/* Images */}
                  {item.type === "image" && (
                    <img 
                      src={item.url} 
                      alt={item.name} 
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      loading="lazy"
                      referrerPolicy="no-referrer"
                    />
                  )}

                  {/* Videos */}
                  {item.type === "video" && (
                    <video 
                      src={item.url} 
                      className="h-full w-full object-cover group-hover:scale-102 transition-transform duration-300" 
                      preload="metadata"
                      muted
                      playsInline
                    />
                  )}

                  {/* Audio */}
                  {item.type === "audio" && (
                    <div className="text-[#ff5f00] flex flex-col items-center space-y-1.5 p-4">
                      <div className="h-12 w-12 rounded-full bg-orange-50 dark:bg-orange-950/20 flex items-center justify-center">
                        <MusicIcon className="h-6 w-6" />
                      </div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-400">Audio Soundtrack</span>
                    </div>
                  )}

                  {/* Documents */}
                  {item.type === "document" && (
                    <div className="text-[#ff5f00] flex flex-col items-center space-y-1.5 p-4">
                      <div className="h-12 w-12 rounded-full bg-amber-50 dark:bg-amber-950/20 flex items-center justify-center">
                        <FileText className="h-6 w-6 text-amber-600 dark:text-amber-400" />
                      </div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-400">PDF / Text Doc</span>
                    </div>
                  )}

                  {/* Other */}
                  {item.type === "other" && (
                    <div className="text-neutral-500 flex flex-col items-center space-y-1.5 p-4">
                      <div className="h-12 w-12 rounded-full bg-neutral-100 dark:bg-neutral-800 flex items-center justify-center">
                        <File className="h-6 w-6 text-neutral-500" />
                      </div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-400">Other Asset File</span>
                    </div>
                  )}

                  {/* Hover Overlay triggers Lightbox or Direct URL */}
                  <div className="absolute inset-0 bg-neutral-950/40 opacity-0 group-hover/preview:opacity-100 transition-opacity flex items-center justify-center gap-2.5 z-2">
                    <button
                      type="button"
                      onClick={() => setLightboxItem(item)}
                      className="bg-white hover:bg-neutral-100 text-neutral-900 h-9 w-9 rounded-full flex items-center justify-center transition-transform hover:scale-115 shadow-md cursor-pointer"
                      title="Inspect full screen asset"
                    >
                      <Eye className="h-4 w-4" />
                    </button>
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="bg-white hover:bg-neutral-100 text-neutral-900 h-9 w-9 rounded-full flex items-center justify-center transition-transform hover:scale-115 shadow-md flex shrink-0"
                      title="Open file in new tab"
                    >
                      <ExternalLink className="h-4 w-4 m-auto" />
                    </a>
                  </div>

                  {/* Badge representing Type */}
                  <span className="absolute bottom-3 left-3 bg-neutral-900/85 text-white text-[9px] uppercase font-black px-2 py-0.5 rounded-md tracking-wider backdrop-blur-xs select-none">
                    {item.type}
                  </span>
                </div>

                {/* Info and Actions panel */}
                <div className="p-4 flex-grow flex flex-col justify-between space-y-3.5 text-left">
                  <div>
                    <span 
                      className="block text-xs font-bold text-neutral-850 dark:text-neutral-200 line-clamp-1 break-all" 
                      title={item.name}
                    >
                      {item.name}
                    </span>
                    <div className="flex items-center gap-1.5 text-[10px] text-neutral-400 dark:text-neutral-550 mt-1 font-mono">
                      <span>{formatBytes(item.size)}</span>
                      <span>&bull;</span>
                      <span>{new Date(item.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}</span>
                    </div>
                  </div>

                  <div className="space-y-1.5 pt-2 border-t border-neutral-100/50 dark:border-neutral-850/55">
                    {/* 1. Relative path button */}
                    <button
                      type="button"
                      onClick={() => copyToClipboard(relativePath, `${item.name}-rel`)}
                      className="w-full bg-neutral-50 dark:bg-[#1a1b18] hover:bg-[#ff5f00]/5 hover:text-[#ff5f00] dark:hover:bg-[#ff5f00]/5 text-neutral-600 dark:text-neutral-300 text-[10px] font-bold py-1.5 px-3 rounded-lg flex items-center justify-between border border-neutral-250/30 dark:border-neutral-800 transition shadow-2xs group cursor-pointer"
                    >
                      <span className="font-mono text-[9px] text-[#ff5f00]">Relative Path</span>
                      <span className="flex items-center gap-1 text-[9px]">
                        {copiedIndex === `${item.name}-rel` ? (
                          <>
                            <Check className="h-3 w-3 text-emerald-500" />
                            <span className="text-emerald-500">Copied!</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3 w-3 text-neutral-400 group-hover:text-[#ff5f00]" />
                            <span>Copy link</span>
                          </>
                        )}
                      </span>
                    </button>

                    {/* 2. Absolute URL Button */}
                    <button
                      type="button"
                      onClick={() => copyToClipboard(absoluteUrl, `${item.name}-abs`)}
                      className="w-full bg-neutral-50 dark:bg-[#1a1b18] hover:bg-[#ff5f00]/5 hover:text-[#ff5f00] dark:hover:bg-[#ff5f00]/5 text-neutral-600 dark:text-neutral-300 text-[10px] font-bold py-1.5 px-3 rounded-lg flex items-center justify-between border border-neutral-250/30 dark:border-neutral-800 transition shadow-2xs group cursor-pointer"
                    >
                      <span className="font-mono text-[9px] text-amber-600 dark:text-amber-400">Absolute URL</span>
                      <span className="flex items-center gap-1 text-[9px]">
                        {copiedIndex === `${item.name}-abs` ? (
                          <>
                            <Check className="h-3 w-3 text-emerald-500" />
                            <span className="text-emerald-500">Copied!</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3 w-3 text-neutral-400 group-hover:text-[#ff5f00]" />
                            <span>Copy link</span>
                          </>
                        )}
                      </span>
                    </button>

                    {/* Delete asset (Only Admin can trigger file level deletions) */}
                    {isAdmin && (
                      <div className="pt-1.5 flex justify-end">
                        <button
                          type="button"
                          onClick={() => onDelete(item.name)}
                          className="text-[10px] font-bold text-red-500 hover:text-red-750 dark:text-red-400 dark:hover:text-red-300 flex items-center gap-1 cursor-pointer transition select-none hover:underline"
                          title="Permanently remove file from repository disk storage"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>Delete Asset</span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Lightbox Preview Modal */}
      {lightboxItem && (
        <div 
          className="fixed inset-0 z-50 bg-neutral-950/90 flex flex-col justify-between p-6 animate-fade-in"
          onClick={() => setLightboxItem(null)}
        >
          {/* Header */}
          <div className="flex justify-between items-center text-white text-left max-w-7xl mx-auto w-full">
            <div>
              <h3 className="font-display font-black text-lg max-w-2xl break-all leading-tight">
                {lightboxItem.name}
              </h3>
              <p className="text-xs text-neutral-400 mt-1 font-mono">
                {formatBytes(lightboxItem.size)} &bull; {lightboxItem.type.toUpperCase()} file type
              </p>
            </div>
            <button
              onClick={() => setLightboxItem(null)}
              className="text-white hover:text-neutral-400 text-3xl font-light cursor-pointer select-none h-11 w-11 flex items-center justify-center rounded-full bg-white/5"
            >
              ✕
            </button>
          </div>

          {/* Interactive display context */}
          <div className="flex-1 my-6 flex items-center justify-center max-w-7xl mx-auto w-full overflow-hidden" onClick={e => e.stopPropagation()}>
            
            {lightboxItem.type === "image" && (
              <img 
                src={lightboxItem.url} 
                alt={lightboxItem.name} 
                className="max-h-[70vh] max-w-full object-contain rounded-lg shadow-xl" 
                referrerPolicy="no-referrer"
              />
            )}

            {lightboxItem.type === "video" && (
              <video 
                src={lightboxItem.url} 
                className="max-h-[70vh] max-w-full rounded-lg shadow-xl" 
                controls 
                autoPlay
                playsInline
              />
            )}

            {lightboxItem.type === "audio" && (
              <div className="bg-[#1f201d] border border-neutral-800 p-8 rounded-3xl text-center space-y-4 max-w-md w-full">
                <MusicIcon className="h-12 w-12 text-[#ff5f00] mx-auto animate-bounce" />
                <span className="block font-bold text-sm text-white max-w-xs mx-auto truncate" title={lightboxItem.name}>{lightboxItem.name}</span>
                <audio src={lightboxItem.url} className="w-full" controls autoPlay />
              </div>
            )}

            {["document", "other"].includes(lightboxItem.type) && (
              <div className="bg-[#1f201d] border border-neutral-800 p-12 rounded-3xl text-center space-y-4 max-w-md w-full text-white">
                <FileText className="h-16 w-16 text-amber-500 mx-auto" />
                <span className="block font-bold text-sm truncate" title={lightboxItem.name}>{lightboxItem.name}</span>
                <p className="text-xs text-neutral-400">Full-screen direct previewing is not available for standard documents. Open or download the item directly to view.</p>
                <div className="pt-4 flex gap-4 justify-center">
                  <a
                    href={lightboxItem.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bg-[#ff5f00] hover:bg-[#ff7a2d] text-white font-bold text-xs uppercase px-4 py-2 rounded-lg transition"
                  >
                    Open in New Tab
                  </a>
                  <a
                    href={lightboxItem.url}
                    download={lightboxItem.name}
                    className="bg-neutral-800 hover:bg-neutral-700 text-white font-bold text-xs uppercase px-4 py-2 rounded-lg transition"
                  >
                    Download File
                  </a>
                </div>
              </div>
            )}

          </div>

          {/* Action Footer */}
          <div className="flex gap-4 items-center justify-center text-white pb-4 max-w-7xl mx-auto w-full">
            <button
              onClick={() => copyToClipboard(lightboxItem.url, "modal-url")}
              className="bg-[#ff5f00] hover:bg-[#ff7a2d] font-bold text-xs uppercase px-4 py-2 rounded-lg cursor-pointer select-none transition"
            >
              Copy Relative Link
            </button>
            <button
              onClick={() => copyToClipboard(window.location.origin + lightboxItem.url, "modal-abs")}
              className="bg-neutral-800 hover:bg-neutral-700 font-bold text-xs uppercase px-4 py-2 rounded-lg cursor-pointer select-none transition"
            >
              Copy Absolute URL
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
