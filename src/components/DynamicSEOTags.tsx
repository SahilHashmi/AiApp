import React, { useEffect } from "react";
import { BlogPost, Project, Category } from "../types";

interface DynamicSEOTagsProps {
  selectedPost: BlogPost | null;
  currentTab: string;
  categories: Category[];
  projects: Project[];
}

export const DynamicSEOTags: React.FC<DynamicSEOTagsProps> = ({
  selectedPost,
  currentTab,
  categories,
  projects,
}) => {
  useEffect(() => {
    // 1. Identify the environment origin safely
    const origin = window.location.origin;

    // 2. Generate path based on dynamic view state
    let path = "";
    if (selectedPost) {
      path = `/blogs/${selectedPost.slug}`;
    } else {
      switch (currentTab) {
        case "home":
          path = "/";
          break;
        case "about":
          path = "/about";
          break;
        case "projects":
          path = "/projects";
          break;
        case "services":
          path = "/services";
          break;
        case "blogs":
          path = "/blogs";
          break;
        case "contact":
          path = "/contact";
          break;
        case "dashboard":
          path = "/dashboard";
          break;
        case "page-editor":
          path = "/page-editor";
          break;
        default:
          path = `/${currentTab}`;
      }
    }

    // Canonical rules: Normalize parameters and trailing slash
    // Strip trailing slashes, remove any query params (already done as we build path from state)
    let processedPath = path.trim().replace(/\/+$/, "");
    if (processedPath === "") {
      processedPath = "/";
    }
    const canonicalUrl = `${origin}${processedPath}`;

    // 3. Set page metadata based on dynamic view context
    let seoTitle = "EcoSphere - Ecological Research Institute";
    let seoDescription = "Unifying ecological scientific surveys, conservation, species cataloguing, and advanced biodiversity analytical datasets.";
    let seoImage = "https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&w=1200&q=80"; // High-quality defaults
    let pageType = "website";

    // Detailed context population
    if (selectedPost) {
      seoTitle = selectedPost.metaTitle || `${selectedPost.title} | EcoSphere Research`;
      seoDescription = (selectedPost.metaDescription || selectedPost.excerpt || "").substring(0, 160);
      seoImage = selectedPost.coverImage;
      pageType = "article";
    } else {
      switch (currentTab) {
        case "home":
          seoTitle = "EcoSphere - Ecological Research & Conservation Portal";
          seoDescription = "Leading dynamic environmental research, telemetry tracking interfaces, taxonomic classification databases, and modern preservation efforts.";
          break;
        case "about":
          seoTitle = "About Us | EcoSphere Scientific Registry";
          seoDescription = "Learn about EcoSphere’s history, founders, peer reviews of global ecological restoration paradigms, and our core scientific team.";
          break;
        case "projects":
          seoTitle = "Ecological Showcase | EcoSphere Research Registry";
          seoDescription = "Review ecological restoration programs, telemetry tracking initiatives, and high-impact biodiversity field observations.";
          break;
        case "services":
          seoTitle = "Analytical Services & Solutions | EcoSphere";
          seoDescription = "Browse tactical scientific assessment suites, automated telemetry systems, and data consulting sheets tailored to global environmental standards.";
          break;
        case "blogs":
          seoTitle = "Scientific Publications & Research Field Notes | EcoSphere";
          seoDescription = "Explore deep-dive technical reviews, peer-reviewed conservation papers, and fieldwork notes categorization index.";
          break;
        case "contact":
          seoTitle = "Registry Ingress | Contact Scientific Board at EcoSphere";
          seoDescription = "Get in touch with EcoSphere. Submit data collaborations requests, project integration proposals, or public field findings.";
          break;
        default:
          seoTitle = `${currentTab.toUpperCase()} | EcoSphere Portal`;
          seoDescription = `Interactive ecological workspace module for virtual ${currentTab} parameter dashboards.`;
      }
    }

    // Update standard HTML Head Elements
    document.title = seoTitle;

    const setMetaTag = (propertyOrName: string, content: string, isProperty = true) => {
      let element = document.querySelector(isProperty ? `meta[property="${propertyOrName}"]` : `meta[name="${propertyOrName}"]`);
      if (!element) {
        element = document.createElement("meta");
        if (isProperty) {
          element.setAttribute("property", propertyOrName);
        } else {
          element.setAttribute("name", propertyOrName);
        }
        document.head.appendChild(element);
      }
      element.setAttribute("content", content);
    };

    // Open Graph Tags
    setMetaTag("og:type", pageType);
    setMetaTag("og:title", seoTitle);
    setMetaTag("og:description", seoDescription);
    setMetaTag("og:url", canonicalUrl);
    setMetaTag("og:image", seoImage);
    setMetaTag("og:site_name", "EcoSphere Scientific Research");
    setMetaTag("og:locale", "en_US");

    // Twitter Card Tags
    setMetaTag("twitter:card", "summary_large_image", false);
    setMetaTag("twitter:title", seoTitle, false);
    setMetaTag("twitter:description", seoDescription, false);
    setMetaTag("twitter:image", seoImage, false);
    setMetaTag("twitter:site", "@EcoSphereResearch", false);

    // Canonical link
    let canonLink = document.querySelector('link[rel="canonical"]');
    if (!canonLink) {
      canonLink = document.createElement("link");
      canonLink.setAttribute("rel", "canonical");
      document.head.appendChild(canonLink);
    }
    canonLink.setAttribute("href", canonicalUrl);

    // Dynamic JSON-LD structured data block
    const oldScripts = document.querySelectorAll('script[type="application/ld+json"]');
    oldScripts.forEach((s) => s.remove());

    const schemas: any[] = [];

    // Core schema components (Website + Organization)
    const websiteSchema = {
      "@context": "https://schema.org",
      "@type": "WebSite",
      "name": "EcoSphere",
      "url": origin,
      "potentialAction": {
        "@type": "SearchAction",
        "target": `${origin}/blogs?search={search_term_string}`,
        "query-input": "required name=search_term_string",
      },
    };
    schemas.push(websiteSchema);

    // Corporate entity / Organization
    const organizationSchema = {
      "@context": "https://schema.org",
      "@type": "Organization",
      "@id": `${origin}/#organization`,
      "name": "EcoSphere Scientific Research Institute",
      "url": origin,
      "logo": "https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&w=400&q=80",
      "sameAs": [
        "https://twitter.com/EcoSphereResearch",
        "https://github.com/EcoSphereResearch",
        "https://linkedin.com/company/ecosphere-research",
      ],
    };
    schemas.push(organizationSchema);

    // Dynamic Brand Scheme representation
    const brandSchema = {
      "@context": "https://schema.org",
      "@type": "Brand",
      "name": "EcoSphere",
      "logo": "https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&w=400&q=80",
      "description": "Premium scientific conservation methodology and ecological modeling suites.",
    };
    schemas.push(brandSchema);

    // Interactive Breadcrumbs representation (Sitemaps list)
    const breadcrumbListItems = [
      {
        "@type": "ListItem",
        "position": 1,
        "name": "Home",
        "item": origin,
      },
    ];

    if (currentTab !== "home" || selectedPost) {
      const topTabName = selectedPost ? "Publications" : currentTab;
      breadcrumbListItems.push({
        "@type": "ListItem",
        "position": 2,
        "name": topTabName.charAt(0).toUpperCase() + topTabName.slice(1),
        "item": `${origin}/${selectedPost ? "blogs" : currentTab}`,
      });

      if (selectedPost) {
        breadcrumbListItems.push({
          "@type": "ListItem",
          "position": 3,
          "name": selectedPost.title,
          "item": canonicalUrl,
        });
      }
    }

    const breadcrumbSchema = {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      "itemListElement": breadcrumbListItems,
    };
    schemas.push(breadcrumbSchema);

    // Author / Scholar / Person Profiles schema (Dynamic profiles)
    const authorName = selectedPost ? selectedPost.author.name : "Dr. Shrawan Effects";
    const authorPersonSchema = {
      "@context": "https://schema.org",
      "@type": "Person",
      "name": authorName,
      "jobTitle": selectedPost ? selectedPost.author.role : "Senior Scientific Architect",
      "worksFor": {
        "@type": "Organization",
        "name": "EcoSphere Scientific Research Institute",
      },
      "sameAs": [
        "https://scholar.google.com",
        "https://github.com/shrawaneffects",
      ],
    };
    schemas.push(authorPersonSchema);

    // Tab Specific Schema Generation (BlogPosting / Article / Project / FAQ)
    if (selectedPost) {
      const articleSchema = {
        "@context": "https://schema.org",
        "@type": "BlogPosting",
        "mainEntityOfPage": {
          "@type": "WebPage",
          "@id": canonicalUrl,
        },
        "headline": selectedPost.title,
        "description": selectedPost.excerpt,
        "image": selectedPost.coverImage,
        "datePublished": selectedPost.createdAt,
        "dateModified": new Date().toISOString().split("T")[0],
        "author": {
          "@type": "Person",
          "name": selectedPost.author.name,
        },
        "publisher": {
          "@type": "Organization",
          "name": "EcoSphere Scientific Research Institute",
          "logo": {
            "@type": "ImageObject",
            "url": "https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&w=400&q=80",
          },
        },
        "articleSection": selectedPost.category,
      };
      schemas.push(articleSchema);
    } else {
      switch (currentTab) {
        case "projects":
          // List dynamic Project schemas
          projects.slice(0, 10).forEach((prj) => {
            const projectSchema = {
              "@context": "https://schema.org",
              "@type": "CreativeWork",
              "name": prj.title,
              "description": prj.description,
              "image": prj.image,
              "genre": prj.category,
              "author": {
                "@type": "Organization",
                "name": "EcoSphere Scientific Research Institute",
              },
            };
            schemas.push(projectSchema);
          });
          break;

        case "home":
          // FAQPage added dynamically to homepage for SEO rich snippets search results
          const faqSchema = {
            "@context": "https://schema.org",
            "@type": "FAQPage",
            "mainEntity": [
              {
                "@type": "Question",
                "name": "What is the mission of the EcoSphere Scientific Research Institute?",
                "acceptedAnswer": {
                  "@type": "Answer",
                  "text": "EcoSphere unifies international conservationists, ecological scientific surveys, taxonomic dataset structures, and regional action registries to prevent species degradation and accelerate scientific ecosystem modeling.",
                },
              },
              {
                "@type": "Question",
                "name": "Where does EcoSphere operate?",
                "acceptedAnswer": {
                  "@type": "Answer",
                  "text": "EcoSphere operates global dynamic research projects focusing on species tracking telemetry, data cataloguing, and community restoration parameters.",
                },
              },
            ],
          };
          schemas.push(faqSchema);
          break;

        case "blogs":
          // CollectionPage schema mapping category structures
          const collectionSchema = {
            "@context": "https://schema.org",
            "@type": "CollectionPage",
            "name": "EcoSphere Research Publications Archive",
            "description": "Index of global conservation strategies, peer-reviewed telemetry records, and scientific field investigations.",
            "url": canonicalUrl,
            "about": categories.map((c) => ({
              "@type": "Thing",
              "name": c.name,
              "description": c.description,
            })),
          };
          schemas.push(collectionSchema);
          break;

        default:
          // Generic web page schema fallback
          const webPageSchema = {
            "@context": "https://schema.org",
            "@type": "WebPage",
            "name": seoTitle,
            "description": seoDescription,
            "url": canonicalUrl,
          };
          schemas.push(webPageSchema);
      }
    }

    // Inject all elements into head safely in a single JSON block or multiple
    schemas.forEach((schemaData) => {
      const scriptBlock = document.createElement("script");
      scriptBlock.type = "application/ld+json";
      scriptBlock.text = JSON.stringify(schemaData);
      document.head.appendChild(scriptBlock);
    });

    // Cleanup phase
    return () => {
      // Tags will be updated in the next render cycle automatically.
    };
  }, [selectedPost, currentTab, categories, projects]);

  return null; // Side-effect only component
};
