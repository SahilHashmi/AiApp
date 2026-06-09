import React, { useState } from "react";
import { BlogPost, Project, Service, Category } from "../types";
import { EntitySummary } from "../utils/seoLinkAnalyzer";
import { 
  Sliders, 
  Link, 
  AlertTriangle, 
  CheckCircle, 
  ChevronDown, 
  ChevronUp, 
  HelpCircle, 
  FileText, 
  FolderOpen,
  Settings, 
  Layers, 
  Briefcase, 
  Sparkles,
  Info
} from "lucide-react";

interface SeoAuditPanelProps {
  posts: BlogPost[];
  pagesContent: Record<string, string>;
  projects: Project[];
  categories: Category[];
  services: Service[];
  siteLinkAnalysis: Record<string, EntitySummary>;
  onEditPost: (post: BlogPost) => void;
  onSelectTab: (tab: "home" | "about" | "projects" | "services" | "blogs" | "contact" | "dashboard" | "page-editor") => void;
  onSelectAdminTab: (tab: "analytics" | "posts" | "comments" | "enquiries" | "projects" | "categories" | "seo-audit") => void;
}

export const SeoAuditPanel: React.FC<SeoAuditPanelProps> = ({
  posts,
  pagesContent,
  projects,
  categories,
  services,
  siteLinkAnalysis,
  onEditPost,
  onSelectTab,
  onSelectAdminTab,
}) => {
  const [filterType, setFilterType] = useState<"all" | "page" | "post" | "project" | "category" | "service" | "orphan">("all");
  const [expandedRow, setExpandedRow] = useState<string | null>(null);

  // Convert analysis to list
  const items = Object.values(siteLinkAnalysis) as EntitySummary[];

  // Compute metrics
  const totalItems = items.length;
  const orphanCount = items.filter(i => i.isOrphan).length;
  const totalInternalLinks = items.reduce((sum, i) => sum + i.incomingCount, 0);

  // Find most connected
  const topConnected = [...items].sort((a, b) => b.incomingCount - a.incomingCount)[0];

  // Filter listings
  const filteredItems = items.filter(item => {
    if (filterType === "all") return true;
    if (filterType === "orphan") return item.isOrphan;
    return item.type === filterType;
  });

  const getBadgeStyle = (type: string) => {
    switch (type) {
      case "page":
        return "bg-neutral-100 text-neutral-800 border-neutral-200";
      case "post":
        return "bg-green-50 text-green-700 border-green-200/50";
      case "project":
        return "bg-indigo-50 text-indigo-700 border-indigo-200/50";
      case "category":
        return "bg-amber-50 text-[#ff5f00] border-amber-200/50";
      case "service":
        return "bg-blue-50 text-blue-700 border-blue-200/50";
      default:
        return "bg-neutral-50 text-neutral-600";
    }
  };

  const getBadgeIcon = (type: string) => {
    switch (type) {
      case "page":
        return <FileText className="h-3 w-3" />;
      case "post":
        return <BookMarkIcon className="h-3 w-3" />;
      case "project":
        return <Briefcase className="h-3 w-3" />;
      case "category":
        return <Layers className="h-3 w-3" />;
      case "service":
        return <Settings className="h-3 w-3" />;
      default:
        return <Info className="h-3 w-3" />;
    }
  };

  return (
    <div className="space-y-6 font-sans">
      {/* Overview Dashboard */}
      <div className="bg-white p-5 rounded-2xl border border-neutral-200 shadow-xs">
        <h3 className="text-sm font-bold uppercase tracking-wider text-neutral-600 border-b border-neutral-100 pb-3 flex items-center gap-2">
          <Sliders className="h-4 w-4 text-[#ff5f00]" />
          Yoast SEO: Link Connections Strategy Center
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-4">
          <div className="p-4 rounded-xl bg-neutral-50 border border-neutral-150">
            <span className="text-[10px] uppercase font-black tracking-wider text-neutral-400 block">Total Tracked Elements</span>
            <span className="text-2xl font-black text-neutral-900 mt-1 block">{totalItems}</span>
            <span className="text-[9px] text-neutral-500 block mt-0.5">Pages, posts, services & categories</span>
          </div>

          <div className="p-4 rounded-xl bg-neutral-50 border border-neutral-150">
            <span className="text-[10px] uppercase font-black tracking-wider text-neutral-400 block">Orphaned Pages (Danger)</span>
            <span className={`text-2xl font-black mt-1 block flex items-center gap-1.5 ${orphanCount > 0 ? "text-amber-600" : "text-green-600"}`}>
              {orphanCount}
              {orphanCount > 0 && <AlertTriangle className="h-5 w-5 text-amber-500 animate-pulse" />}
            </span>
            <span className="text-[9px] text-neutral-500 block mt-0.5">No internal link points to these items!</span>
          </div>

          <div className="p-4 rounded-xl bg-neutral-50 border border-neutral-150">
            <span className="text-[10px] uppercase font-black tracking-wider text-neutral-400 block">Total Internal Links</span>
            <span className="text-2xl font-black text-neutral-900 mt-1 block">{totalInternalLinks}</span>
            <span className="text-[9px] text-neutral-500 block mt-0.5">Direct anchor connectivity links</span>
          </div>

          {topConnected && (
            <div className="p-4 rounded-xl bg-neutral-50 border border-neutral-150">
              <span className="text-[10px] uppercase font-black tracking-wider text-neutral-400 block">Top Connected Hub</span>
              <span className="text-xs font-bold text-neutral-900 mt-1 block truncate" title={topConnected.title}>
                {topConnected.title}
              </span>
              <span className="text-[9px] text-green-600 block mt-0.5 flex items-center gap-0.5">
                <CheckCircle className="h-3 w-3 inline" /> {topConnected.incomingCount} incoming referrals
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Yoast SEO Recommendations Card */}
      <div className="bg-[#fcfcf9] p-5 rounded-2xl border border-neutral-200 flex gap-4 items-start">
        <Sparkles className="h-6 w-6 text-brand-orange shrink-0 mt-0.5 animate-bounce" />
        <div className="space-y-1 text-left">
          <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-800">
            Yoast Link Strategy Advisory
          </h4>
          <p className="text-xs text-neutral-500 leading-relaxed max-w-4xl">
            Internal linking is the cornerstone of search engine crawls and human navigation. Search engines follow links to understand relationships between your pages. 
            <strong> Orphaned content</strong> has zero incoming links, making it virtually secure but completely invisible to Google or search aggregators. Add links from highly linked structural hubs (like the <strong>Home Page Portal</strong> or active <strong>Blogs</strong>) to your newly established categories and services to unlock page potential and clear indexing warnings.
          </p>
        </div>
      </div>

      {/* Table and Filter Controls */}
      <div className="bg-white rounded-2xl border border-neutral-200 overflow-hidden shadow-xs">
        {/* Navigation Filters */}
        <div className="flex bg-neutral-50 border-b border-neutral-200 p-2 overflow-x-auto gap-1">
          {[
            { id: "all", label: "All Assets" },
            { id: "page", label: "Pages" },
            { id: "post", label: "Posts" },
            { id: "project", label: "Projects" },
            { id: "category", label: "Categories" },
            { id: "service", label: "Services" },
            { id: "orphan", label: "Orphaned Content ⚠️" }
          ].map(opt => (
            <button
              key={opt.id}
              onClick={() => {
                setFilterType(opt.id as any);
                setExpandedRow(null);
              }}
              className={`px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider rounded-lg transition-all cursor-pointer border ${
                filterType === opt.id 
                  ? "bg-[#ff5f00] text-white border-[#ff5f00] shadow-xs" 
                  : "bg-white text-neutral-500 border-neutral-200 hover:text-neutral-800 hover:bg-neutral-50"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        {/* Listings List */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50/50 text-neutral-400 font-extrabold uppercase tracking-wider">
                <th className="py-3 px-4 w-1/3">Entity Title / Classification</th>
                <th className="py-3 px-2">Path Slug</th>
                <th className="py-3 px-2 text-center w-1/12">Incoming References</th>
                <th className="py-3 px-2 text-center w-1/12">Outgoing Referrals</th>
                <th className="py-3 px-2 text-center w-1/12">Yoast Status</th>
                <th className="py-3 px-4 text-right">Connect Map</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100 font-medium text-neutral-700">
              {filteredItems.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-neutral-400 italic">
                    No items found matching the selected filter query.
                  </td>
                </tr>
              ) : (
                filteredItems.map(item => {
                  const isExpanded = expandedRow === item.id;
                  const inColorClass = item.incomingCount >= 3 
                    ? "text-green-600 bg-green-50 border-green-200/50" 
                    : item.incomingCount >= 1 
                      ? "text-blue-600 bg-blue-50 border-blue-200/50" 
                      : "text-red-600 bg-red-50 border-red-200/50 animate-pulse font-black";

                  const outColorClass = item.outgoingCount > 0 
                    ? "text-green-600 bg-green-50 border-green-200/50" 
                    : "text-amber-600 bg-amber-50 border-amber-205/50 font-black";

                  return (
                    <React.Fragment key={item.id}>
                      <tr className={`hover:bg-neutral-50/40 transition-colors ${isExpanded ? "bg-neutral-50/60" : ""}`}>
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-2.5">
                            <span className={`inline-flex items-center gap-1 text-[9px] font-black uppercase tracking-wider py-0.5 px-2 rounded-full border ${getBadgeStyle(item.type)}`}>
                              {getBadgeIcon(item.type)}
                              {item.type}
                            </span>
                            <span className="font-bold text-neutral-900 truncate max-w-xs">{item.title}</span>
                          </div>
                        </td>
                        <td className="py-3.5 px-2 font-mono text-[11px] text-neutral-500 font-medium max-w-[150px] truncate" title={item.path}>
                          {item.path}
                        </td>
                        <td className="py-3.5 px-2 text-center">
                          <span className={`inline-block py-0.5 px-2 rounded-md font-mono font-bold text-[11px] border ${inColorClass}`}>
                            {item.incomingCount}
                          </span>
                        </td>
                        <td className="py-3.5 px-2 text-center">
                          <span className={`inline-block py-0.5 px-2 rounded-md font-mono font-bold text-[11px] border ${outColorClass}`}>
                            {item.outgoingCount}
                          </span>
                        </td>
                        <td className="py-3.5 px-2 text-center">
                          {item.isOrphan ? (
                            <span className="inline-flex items-center gap-1 text-[9px] font-extrabold uppercase bg-amber-50 text-amber-700 py-0.5 px-2 rounded border border-amber-250/50" title="Orphan content: zero incoming links!">
                              <AlertTriangle className="h-3 w-3 text-amber-500 shrink-0" /> Orphan
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-[9px] font-extrabold uppercase bg-green-50 text-green-700 py-0.5 px-2 rounded border border-green-200/50 font-sans">
                              <CheckCircle className="h-3 w-3 text-green-500 shrink-0" /> Safe
                            </span>
                          )}
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <button
                            onClick={() => setExpandedRow(isExpanded ? null : item.id)}
                            className="inline-flex items-center gap-1 bg-neutral-100 hover:bg-neutral-200 text-neutral-700 font-extrabold text-[10px] uppercase tracking-wider px-2.5 py-1 rounded transition-all cursor-pointer"
                          >
                            Map {isExpanded ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
                          </button>
                        </td>
                      </tr>

                      {/* Expandable Connections details */}
                      {isExpanded && (
                        <tr className="bg-neutral-50 border-t border-b border-neutral-200/80">
                          <td colSpan={6} className="p-4 px-6 text-neutral-800 font-sans">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
                              {/* Incoming link sources */}
                              <div className="space-y-2 border-r border-neutral-200/80 pr-4">
                                <h5 className="font-extrabold uppercase text-[10px] text-neutral-500 tracking-wider flex items-center gap-1.5 leading-none">
                                  <Link className="h-3.5 w-3.5 text-green-600 rotate-45" />
                                  Incoming Links to this element ({item.incomingSources.length})
                                </h5>

                                {item.incomingSources.length === 0 ? (
                                  <div className="bg-amber-50/40 p-3 rounded-lg text-neutral-500 italic text-[11px] leading-relaxed border border-amber-200/30">
                                    No incoming links found across current site markup. Resolving Tip: Link to this element from highly readable modules such as the Home Page or corresponding active articles.
                                  </div>
                                ) : (
                                  <div className="space-y-1.5 max-h-44 overflow-y-auto pr-1">
                                    {item.incomingSources.map(src => (
                                      <div key={src.id} className="flex items-center justify-between p-2 bg-white rounded-lg border border-neutral-150">
                                        <div className="flex items-center gap-2">
                                          <span className="text-[9px] bg-neutral-100 text-neutral-600 font-extrabold px-1.5 py-0.5 rounded border border-neutral-250/20 uppercase tracking-wide">
                                            {src.type}
                                          </span>
                                          <span className="font-semibold text-neutral-900 truncate max-w-[180px]">{src.title}</span>
                                        </div>
                                        <button
                                          onClick={() => {
                                            if (src.type === "page") {
                                              onSelectTab("page-editor");
                                            } else if (src.type === "post") {
                                              onSelectTab("dashboard");
                                              onSelectAdminTab("posts");
                                              const actualPost = posts.find(p => p.id === src.id);
                                              if (actualPost) onEditPost(actualPost);
                                            } else if (src.type === "project") {
                                              onSelectTab("dashboard");
                                              onSelectAdminTab("projects");
                                            } else if (src.type === "category") {
                                              onSelectTab("dashboard");
                                              onSelectAdminTab("categories");
                                            }
                                          }}
                                          className="text-[9px] font-black uppercase text-[#ff5f00] hover:underline cursor-pointer"
                                        >
                                          Edit Source Code →
                                        </button>
                                      </div>
                                    ))}
                                  </div>
                                )}
                              </div>

                              {/* Outgoing links references */}
                              <div className="space-y-2">
                                <h5 className="font-extrabold uppercase text-[10px] text-neutral-500 tracking-wider flex items-center gap-1.5 leading-none">
                                  <Link className="h-3.5 w-3.5 text-blue-600 -rotate-45" />
                                  Outgoing Internal Links from here ({item.outgoingTargets.length})
                                </h5>

                                {item.outgoingTargets.length === 0 ? (
                                  <div className="bg-neutral-100/50 p-3 rounded-lg text-neutral-500 italic text-[11px] border border-neutral-200/50">
                                    No outgoing internal links found. Link out can increase readability. Wrap key terms in standard HTML anchor tags referencing relative paths! (e.g. &lt;a href="/about"&gt;About Us&lt;/a&gt;)
                                  </div>
                                ) : (
                                  <div className="space-y-1.5 max-h-44 overflow-y-auto pr-1">
                                    {item.outgoingTargets.map(tgt => (
                                      <div key={tgt.id} className="flex items-center p-2 bg-white rounded-lg border border-neutral-150 gap-2">
                                        <span className="text-[9px] bg-neutral-100 text-neutral-600 font-extrabold px-1.5 py-0.5 rounded border border-neutral-250/20 uppercase tracking-wide">
                                          {tgt.type}
                                        </span>
                                        <span className="font-semibold text-neutral-900 truncate max-w-[200px]">{tgt.title}</span>
                                      </div>
                                    ))}
                                  </div>
                                )}
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

interface BookMarkIconProps {
  className?: string;
}

const BookMarkIcon: React.FC<BookMarkIconProps> = ({ className }) => (
  <svg 
    xmlns="http://www.w3.org/2000/svg" 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2" 
    strokeLinecap="round" 
    strokeLinejoin="round" 
    className={className}
  >
    <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1-2.5-2.5Z" />
    <path d="M6 6h10" />
    <path d="M6 10h10" />
  </svg>
);
