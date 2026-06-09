import { BlogPost, Project, Service, Category } from "../types";

export interface EntitySummary {
  id: string;
  title: string;
  type: "page" | "post" | "project" | "category" | "service";
  path: string;
  incomingCount: number;
  outgoingCount: number;
  isOrphan: boolean;
  incomingSources: { id: string; title: string; type: string }[];
  outgoingTargets: { id: string; title: string; type: string }[];
}

export function cleanHref(href: string): string {
  if (!href) return "";
  const trimmed = href.trim();
  try {
    if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
      const url = new URL(trimmed);
      return url.pathname + url.search + url.hash;
    }
  } catch (e) {
    // ignore parsing errors
  }
  return trimmed;
}

export function parseLinksFromHtml(html: string): string[] {
  if (!html) return [];
  const hrefs: string[] = [];
  const regex = /href=["']([^"']+)["']/gi;
  let match;
  while ((match = regex.exec(html)) !== null) {
    if (match[1]) {
      hrefs.push(match[1].trim());
    }
  }
  return hrefs;
}

export function analyzeSiteLinks(
  posts: BlogPost[],
  pagesContent: Record<string, string>,
  projects: Project[],
  categories: Category[],
  services: Service[]
): Record<string, EntitySummary> {
  // 1. Build list of all entities with identification rules
  const registry: {
    id: string;
    title: string;
    type: "page" | "post" | "project" | "category" | "service";
    path: string;
    content: string;
    match: (href: string) => boolean;
  }[] = [];

  // Add pages
  const pageKeys = ["home", "about", "projects", "services", "blogs", "categories", "contact", "page-editor"];
  const pageTitles: Record<string, string> = {
    home: "Home Page Portal",
    about: "About Us History",
    projects: "Projects Corridors",
    services: "Services Technical Sheets",
    blogs: "Blogs Directory",
    categories: "Ecosystem Categories Directory",
    contact: "Contact Framework",
    "page-editor": "Rich Editor Handbook",
  };

  pageKeys.forEach((key) => {
    const rawPath = key === "home" ? "/" : `/${key}`;
    registry.push({
      id: `page-${key}`,
      title: pageTitles[key] || `${key.toUpperCase()} Page`,
      type: "page",
      path: rawPath,
      content: pagesContent[key] || "",
      match: (href) => {
        const cleaned = cleanHref(href);
        if (cleaned === rawPath) return true;
        if (key === "home" && (cleaned === "" || cleaned === "/home")) return true;
        return false;
      },
    });
  });

  // Add posts
  posts.forEach((post) => {
    registry.push({
      id: post.id,
      title: post.title,
      type: "post",
      path: `/blogs/${post.slug}`,
      content: post.content || "",
      match: (href) => {
        const cleaned = cleanHref(href);
        return (
          cleaned === `/blogs/${post.slug}` ||
          cleaned === `/blog/${post.slug}` ||
          cleaned.endsWith(`/${post.slug}`)
        );
      },
    });
  });

  // Add categories
  categories.forEach((cat) => {
    const defaultUrl = `/blogs?category=${cat.slug}`;
    const cleanCatUrl = cleanHref(cat.url || defaultUrl);
    registry.push({
      id: cat.id,
      title: cat.name,
      type: "category",
      path: cat.url || defaultUrl,
      content: cat.description || "",
      match: (href) => {
        const cleaned = cleanHref(href);
        if (cleaned === cleanCatUrl) return true;
        if (cleaned.includes(`category=${cat.slug}`)) return true;
        if (cleaned.includes(`category=${cat.slug.toLowerCase()}`)) return true;
        return false;
      }
    });
  });

  // Add projects
  projects.forEach((prj) => {
    registry.push({
      id: prj.id,
      title: prj.title,
      type: "project",
      path: `/projects#${prj.id}`,
      content: prj.description || "",
      match: (href) => {
        const cleaned = cleanHref(href);
        return (
          cleaned === `/projects#${prj.id}` ||
          cleaned.includes(`id=${prj.id}`) ||
          cleaned.endsWith(`#${prj.id}`)
        );
      },
    });
  });

  // Add services
  services.forEach((srv) => {
    registry.push({
      id: srv.id,
      title: srv.title,
      type: "service",
      path: `/services#${srv.id}`,
      content: srv.description || "",
      match: (href) => {
        const cleaned = cleanHref(href);
        return (
          cleaned === `/services#${srv.id}` ||
          cleaned.includes(`id=${srv.id}`) ||
          cleaned.endsWith(`#${srv.id}`)
        );
      },
    });
  });

  // Initialize summary for each entity
  const summaries: Record<string, EntitySummary> = {};
  registry.forEach((item) => {
    summaries[item.id] = {
      id: item.id,
      title: item.title,
      type: item.type,
      path: item.path,
      incomingCount: 0,
      outgoingCount: 0,
      isOrphan: true,
      incomingSources: [],
      outgoingTargets: [],
    };
  });

  // Calculate links
  registry.forEach((source) => {
    const refs = parseLinksFromHtml(source.content);
    const uniqueTargets = new Set<string>();

    refs.forEach((ref) => {
      // Find which registered entity is being matched
      const matchedTarget = registry.find((t) => t.match(ref));
      if (matchedTarget && matchedTarget.id !== source.id) {
        uniqueTargets.add(matchedTarget.id);
      }
    });

    // Populate outgoing details
    uniqueTargets.forEach((targetId) => {
      const target = summaries[targetId];
      const srcSummary = summaries[source.id];

      if (target && srcSummary) {
        srcSummary.outgoingCount += 1;
        srcSummary.outgoingTargets.push({
          id: target.id,
          title: target.title,
          type: target.type,
        });

        target.incomingCount += 1;
        target.isOrphan = false;
        target.incomingSources.push({
          id: srcSummary.id,
          title: srcSummary.title,
          type: srcSummary.type,
        });
      }
    });
  });

  return summaries;
}
