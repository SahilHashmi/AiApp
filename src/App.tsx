import React, { useState, useEffect, useRef } from "react";
import { 
  Globe, 
  BookOpen, 
  User, 
  Plus, 
  Search, 
  MessageSquare, 
  Settings, 
  LogOut, 
  Check, 
  Trash2, 
  Heart, 
  Eye, 
  TrendingUp, 
  Layers, 
  Compass, 
  Mail, 
  FileText, 
  X, 
  ChevronDown, 
  Edit3, 
  ExternalLink,
  ShieldAlert,
  Folder,
  Sliders,
  Send,
  Sparkles,
  Award,
  AlertCircle,
  Sun,
  Moon,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  Upload,
  Image,
  Copy,
  Menu,
  Github,
  Linkedin,
  Twitter,
  Flag,
  Terminal,
  FileCode,
  Lock,
  Smartphone
} from "lucide-react";
import { BlogPost, Comment, ContactMessage, Project, Service, User as AppUser, AnalyticsSummary, Category, WebStory } from "./types";
import { DynamicSEOTags } from "./components/DynamicSEOTags";
import { WebStoryPlayer } from "./components/WebStoryPlayer";
import { WebStoriesManagerView } from "./components/WebStoriesManagerView";
import { 
  RealTimeSEOChecklist, 
  calculatePostSEO, 
  calculateProjectSEO, 
  calculatePageSEO 
} from "./components/RealTimeSEOChecklist";
import { analyzeSiteLinks, parseLinksFromHtml } from "./utils/seoLinkAnalyzer";
import { SeoAuditPanel } from "./components/SeoAuditPanel";
import { MediaLibraryView } from "./components/MediaLibraryView";

export default function App() {
  // State variables
  const [currentTab, setCurrentTab] = useState<"home" | "about" | "projects" | "services" | "blogs" | "contact" | "dashboard" | "page-editor">("home");
  const [activeUser, setActiveUser] = useState<AppUser | null>(null);

  // Mobile navigation and menu states
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState<boolean>(false);

  // Dynamic social media links state with persistence and editing capabilities
  const [socialLinks, setSocialLinks] = useState<Array<{ id: string; label: string; url: string; icon: string }>>(() => {
    try {
      const saved = localStorage.getItem("shrawan_socials");
      if (saved) return JSON.parse(saved);
    } catch (_) {}
    return [
      { id: "github", label: "GitHub", url: "https://github.com", icon: "Github" },
      { id: "linkedin", label: "LinkedIn", url: "https://linkedin.com", icon: "Linkedin" },
      { id: "twitter", label: "Twitter", url: "https://twitter.com", icon: "Twitter" },
      { id: "globe", label: "Website", url: "https://shrawaneffects.com", icon: "Globe" }
    ];
  });

  // Dynamic App Logo & Favicon
  const [appLogo, setAppLogo] = useState<string>(() => {
    try {
      const saved = localStorage.getItem("app_logo");
      return saved || "";
    } catch (_) {
      return "";
    }
  });

  const [appFavicon, setAppFavicon] = useState<string>(() => {
    try {
      const saved = localStorage.getItem("app_favicon");
      return saved || "";
    } catch (_) {
      return "";
    }
  });

  // Admin Availability status state
  const [adminAvailability, setAdminAvailability] = useState<"Online" | "Away" | "Busy" | "Offline">(() => {
    try {
      const saved = localStorage.getItem("admin_availability");
      return (saved as any) || "Online";
    } catch (_) {
      return "Online";
    }
  });

  const [adminStatusText, setAdminStatusText] = useState<string>(() => {
    try {
      const saved = localStorage.getItem("admin_status_text");
      return saved || "Writing code, engineering systems, and reviewing tech advisory live.";
    } catch (_) {
      return "Writing code, engineering systems, and reviewing tech advisory live.";
    }
  });

  // Popup management
  const [showAdminStatusPopup, setShowAdminStatusPopup] = useState<boolean>(false);
  const [showAdminStatusEditor, setShowAdminStatusEditor] = useState<boolean>(false);

  // Custom Dynamic Page Content states
  const [pagesContent, setPagesContent] = useState<Record<string, string>>({});
  const [loadingPages, setLoadingPages] = useState<boolean>(true);

  // Rich Page Content Editor states
  const [selectedEditPage, setSelectedEditPage] = useState<string>("home");
  const [editorContent, setEditorContent] = useState<string>("");
  const [savingPage, setSavingPage] = useState<boolean>(false);
  const [pageEditorTab, setPageEditorTab] = useState<"write" | "preview">("write");
  const pageEditorContentRef = useRef<HTMLTextAreaElement | null>(null);

  // Light/Dark mode state
  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      return localStorage.getItem("theme") === "dark";
    } catch (_) {
      return false;
    }
  });

  const [urlInputValueStr, setUrlInputValueStr] = useState("/");
  const [copiedUrl, setCopiedUrl] = useState(false);
  
  // Login input
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [loginError, setLoginError] = useState("");
  const [authMode, setAuthMode] = useState<"login" | "restore">("login");
  const [restoreEmail, setRestoreEmail] = useState("");
  const [restoreCode, setRestoreCode] = useState("");
  const [restoreNewPassword, setRestoreNewPassword] = useState("");

  // Data collections state
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [loadingPosts, setLoadingPosts] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("ALL");

  // Single post viewing state
  const [selectedPost, setSelectedPost] = useState<BlogPost | null>(null);
  const [postComments, setPostComments] = useState<Comment[]>([]);
  const [loadingComments, setLoadingComments] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);

  // Leave comment form state
  const [commentName, setCommentName] = useState("");
  const [commentContent, setCommentContent] = useState("");
  const [submitSuccess, setSubmitSuccess] = useState(false);
  
  // Moderate/Reporting State variables
  const [commentToFlag, setCommentToFlag] = useState<Comment | null>(null);
  const [flagReasonText, setFlagReasonText] = useState("");
  const [isFlagging, setIsFlagging] = useState(false);

  // Projects & Services state
  const [projects, setProjects] = useState<Project[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [loadingExtras, setLoadingExtras] = useState(true);

  // Contact form state
  const [contactForm, setContactForm] = useState({ name: "", email: "", subject: "", message: "" });
  const [contactSuccess, setContactSuccess] = useState("");
  const [contactLoading, setContactLoading] = useState(false);

  // Admin and performance state
  const [analytics, setAnalytics] = useState<AnalyticsSummary | null>(null);
  const [allComments, setAllComments] = useState<(Comment & { postTitle: string; postSlug: string })[]>([]);
  const [adminMessages, setAdminMessages] = useState<ContactMessage[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [adminTab, setAdminTab] = useState<"analytics" | "posts" | "comments" | "enquiries" | "projects" | "categories" | "seo-audit" | "media" | "stories-discover">("analytics");
  
  // Media library states
  const [mediaList, setMediaList] = useState<{ name: string; url: string; size: number; type: string; createdAt: string }[]>([]);
  const [loadingMedia, setLoadingMedia] = useState<boolean>(false);
  const [mediaFilter, setMediaFilter] = useState<string>("all");

  // Web Stories states
  const [storiesList, setStoriesList] = useState<WebStory[]>([]);
  const [loadingStories, setLoadingStories] = useState<boolean>(false);
  const [selectedStoryForReader, setSelectedStoryForReader] = useState<WebStory | null>(null);
  
  // Dynamic Yoast SEO Link Analysis
  const siteLinkAnalysis = React.useMemo(() => {
    return analyzeSiteLinks(posts, pagesContent, projects, categories, services);
  }, [posts, pagesContent, projects, categories, services]);

  // Post Creator / Editor form state
  const [isEditing, setIsEditing] = useState(false); // false means creating, true means editing
  const [editPostId, setEditPostId] = useState<string | null>(null);
  const [showPostModal, setShowPostModal] = useState(false);
  const [postForm, setPostForm] = useState({
    title: "",
    slug: "",
    excerpt: "",
    content: "",
    coverImage: "",
    coverAlt: "",
    category: "SPECIES",
    published: true,
    metaTitle: "",
    metaDescription: ""
  });
  const [postFormError, setPostFormError] = useState("");

  // Projects CRUD state
  const [showProjectModal, setShowProjectModal] = useState(false);
  const [isEditingProject, setIsEditingProject] = useState(false);
  const [editProjectId, setEditProjectId] = useState<string | null>(null);
  const [projectForm, setProjectForm] = useState({
    title: "",
    description: "",
    category: "Conservation",
    image: "",
    imageAlt: ""
  });
  const [projectFormError, setProjectFormError] = useState("");

  // Category CRUD state
  const [showCategoryForm, setShowCategoryForm] = useState(false);
  const [isEditingCategory, setIsEditingCategory] = useState(false);
  const [editCategoryId, setEditCategoryId] = useState<string | null>(null);
  const [categoryForm, setCategoryForm] = useState({
    name: "",
    slug: "",
    url: "",
    description: ""
  });
  const [categoryFormError, setCategoryFormError] = useState("");
  const [categorySearchQuery, setCategorySearchQuery] = useState("");
  const [categoryEditorTab, setCategoryEditorTab] = useState<"write" | "preview">("write");
  const categoryDescRef = useRef<HTMLTextAreaElement | null>(null);

  // Rich HTML Editor Tab & Ref Controllers
  const [postEditorTab, setPostEditorTab] = useState<"write" | "preview">("write");
  const [projectEditorTab, setProjectEditorTab] = useState<"write" | "preview">("write");
  const postContentRef = useRef<HTMLTextAreaElement | null>(null);
  const projectDescRef = useRef<HTMLTextAreaElement | null>(null);



  // Toast / Status banner info
  const [toastMessage, setToastMessage] = useState("");

  // Helper fetch which injects the current logged in user ID header for middleware authentication
  const apiFetch = async (url: string, options: RequestInit = {}) => {
    const headers = {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    } as any;
    
    if (activeUser) {
      headers["x-user-id"] = activeUser.id;
    }
    
    return fetch(url, { ...options, headers });
  };

  // Trigger brief alert toasts 
  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage("");
    }, 4000);
  };

  // Light/Dark Mode effect
  useEffect(() => {
    try {
      localStorage.setItem("theme", isDark ? "dark" : "light");
    } catch (_) {}
    if (isDark) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [isDark]);

  // Dynamic favicon synchronization effect
  useEffect(() => {
    let link: HTMLLinkElement | null = document.querySelector("link[rel~='icon']");
    if (!link) {
      link = document.createElement('link');
      link.rel = 'icon';
      document.head.appendChild(link);
    }
    if (appFavicon) {
      link.href = appFavicon;
    } else {
      // Elegant orange SE default favicon matching the brand visual guidelines
      link.href = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='%23ff5f00'%3E%3Crect width='24' height='24' rx='5'/%3E%3Ctext x='50%25' y='65%25' font-size='12' font-weight='900' font-family='sans-serif' fill='white' text-anchor='middle'%3ESE%3C/text%3E%3C/svg%3E";
    }
  }, [appFavicon]);

  // Scroll reading progress bar effect
  useEffect(() => {
    if (!selectedPost) {
      setScrollProgress(0);
      return;
    }

    const handleScroll = () => {
      const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight > 0) {
        const pct = Math.min(100, Math.max(0, (scrollTop / docHeight) * 100));
        setScrollProgress(pct);
      } else {
        setScrollProgress(0);
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    // Run once on load
    handleScroll();

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, [selectedPost]);

  // Virtual routing calculations and handlers
  const getVirtualPath = () => {
    if (selectedPost) {
      return `/blogs/${selectedPost.slug}`;
    }
    if (currentTab === "home") {
      return "/";
    }
    return `/${currentTab}`;
  };

  // Synchronize dynamic URL bar display & standard browser window location address
  useEffect(() => {
    const path = getVirtualPath();
    setUrlInputValueStr(path);
    if (window.location.pathname !== path) {
      window.history.pushState(null, "", path);
    }
  }, [selectedPost, currentTab]);

  // Push state window address resolution on popstate movement (safeguards back/forward actions)
  useEffect(() => {
    const handlePopState = () => {
      const path = window.location.pathname;
      if (path.startsWith("/blogs/")) {
        const slug = path.substring(7); // length of "/blogs/"
        setCurrentTab("blogs");
        const found = posts.find(p => p.slug.toLowerCase() === slug.toLowerCase());
        if (found) {
          setSelectedPost(found);
        } else {
          setSelectedPost(null);
        }
      } else {
        const cleanPath = path.substring(1).toLowerCase();
        const validTabs = ["home", "about", "projects", "services", "blogs", "contact", "dashboard", "page-editor"];
        if (validTabs.includes(cleanPath)) {
          setCurrentTab(cleanPath as any);
        } else {
          setCurrentTab("home");
        }
        setSelectedPost(null);
      }
    };

    window.addEventListener("popstate", handlePopState);
    return () => {
      window.removeEventListener("popstate", handlePopState);
    };
  }, [posts]);

  // Boot strap pathname to direct state tab/slug loaded immediately
  useEffect(() => {
    const path = window.location.pathname;
    if (path.startsWith("/blogs/")) {
      setCurrentTab("blogs");
    } else {
      const cleanPath = path.substring(1).toLowerCase();
      const validTabs = ["home", "about", "projects", "services", "blogs", "contact", "dashboard", "page-editor"];
      if (validTabs.includes(cleanPath)) {
        setCurrentTab(cleanPath as any);
      } else {
        setCurrentTab("home");
      }
    }
  }, []);

  // Post slug selection after posts are downloaded asynchronous
  useEffect(() => {
    const path = window.location.pathname;
    if (path.startsWith("/blogs/") && posts.length > 0) {
      const slug = path.substring(7);
      const found = posts.find(p => p.slug.toLowerCase() === slug.toLowerCase());
      if (found) {
        setSelectedPost(found);
      }
    }
  }, [posts]);

  const handleUrlInputChange = (val: string) => {
    setUrlInputValueStr(val);
  };

  const handleUrlSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const route = urlInputValueStr.trim().toLowerCase();
    
    if (route === "/" || route === "" || route === "/home") {
      setCurrentTab("home");
      setSelectedPost(null);
    } else if (route === "/about") {
      setCurrentTab("about");
      setSelectedPost(null);
    } else if (route === "/projects") {
      setCurrentTab("projects");
      setSelectedPost(null);
    } else if (route === "/services") {
      setCurrentTab("services");
      setSelectedPost(null);
    } else if (route === "/blogs" || route === "/blog") {
      setCurrentTab("blogs");
      setSelectedPost(null);
    } else if (route === "/contact") {
      setCurrentTab("contact");
      setSelectedPost(null);
    } else if (route === "/dashboard") {
      setCurrentTab("dashboard");
      setSelectedPost(null);
    } else if (route.includes("/blogs/")) {
      const parts = route.split("/blogs/");
      const slug = parts[parts.length - 1].trim();
      const matched = posts.find(p => p.slug.toLowerCase() === slug);
      if (matched) {
        setSelectedPost(matched);
      } else {
        setCurrentTab("blogs");
        setSelectedPost(null);
        triggerToast(`Unknown blog slug: ${slug}`);
      }
    } else {
      // try scanning for absolute slug or tab
      const cleanPath = route.replace(/^\//, "");
      const matchedTab = ["home", "about", "projects", "services", "blogs", "contact", "dashboard"].find(t => t === cleanPath);
      if (matchedTab) {
        setCurrentTab(matchedTab as any);
        setSelectedPost(null);
      } else {
        triggerToast(`Path not resolved: ${urlInputValueStr}`);
        setUrlInputValueStr(getVirtualPath());
      }
    }
  };

  const copyUrlToClipboard = () => {
    const fullUrl = `https://savannah-bio.org${getVirtualPath()}`;
    navigator.clipboard.writeText(fullUrl).then(() => {
      setCopiedUrl(true);
      triggerToast("URL address copied to clipboard!");
      setTimeout(() => setCopiedUrl(false), 2000);
    }).catch(() => {
      triggerToast("Failed to copy URL to clipboard");
    });
  };

  // Load posts whenever search or category or login state alters
  const fetchPosts = async () => {
    try {
      setLoadingPosts(true);
      // If logged-in user is admin/author, fetch all posts (deleted ones filter out on server, draft ones show)
      const fetchUrl = (activeUser?.role === "admin" || activeUser?.role === "author") 
        ? `/api/posts?all=true` 
        : `/api/posts`;
      
      const res = await apiFetch(fetchUrl);
      if (res.ok) {
        const data = await res.json();
        setPosts(data);
      }
    } catch (err) {
      console.error("Error loading blog posts:", err);
    } finally {
      setLoadingPosts(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const res = await fetch("/api/categories");
      if (res.ok) {
        setCategories(await res.json());
      }
    } catch (err) {
      console.error("Error loading categories:", err);
    }
  };

  // First cycle bootstrap
  useEffect(() => {
    fetchPosts();
    fetchCategories();
    
    // Fetch static details and sovereign page archives
    const fetchExtras = async () => {
      try {
        setLoadingExtras(true);
        setLoadingPages(true);
        const pRes = await fetch("/api/projects");
        const sRes = await fetch("/api/services");
        const pagesRes = await fetch("/api/pages");
        
        if (pRes.ok) setProjects(await pRes.json());
        if (sRes.ok) setServices(await sRes.json());
        if (pagesRes.ok) {
          const contents = await pagesRes.json();
          setPagesContent(contents);
          if (contents && contents["home"]) {
            setEditorContent(contents["home"]);
          }
        }
      } catch (err) {
        console.error("Error loading dynamic lists or page content:", err);
      } finally {
        setLoadingExtras(false);
        setLoadingPages(false);
      }
    };
    fetchExtras();

    // Recover login user if saved in session
    const savedUser = localStorage.getItem("blog_active_user");
    if (savedUser) {
      try {
        const parsed = JSON.parse(savedUser);
        setActiveUser(parsed);
        if (parsed && parsed.role === "admin") {
          setShowAdminStatusPopup(true);
        }
      } catch (e) {
        localStorage.removeItem("blog_active_user");
      }
    }
  }, []);

  // Sync details when user login state toggles (critical to reload draft posts or admin capabilities)
  useEffect(() => {
    fetchPosts();
    fetchStories();
    if (activeUser) {
      if (activeUser.role === "admin" || activeUser.role === 'author') {
        fetchAnalytics();
      }
      if (activeUser.role === "admin") {
        fetchAdminData();
      }
    } else {
      setAnalytics(null);
      setAllComments([]);
      setAdminMessages([]);
    }
  }, [activeUser]);

  const fetchAnalytics = async () => {
    try {
      const res = await apiFetch("/api/analytics");
      if (res.ok) {
        const data = await res.json();
        setAnalytics(data);
      }
    } catch (e) {
      console.error("Analytics failure: ", e);
    }
  };

  const fetchAdminData = async () => {
    try {
      const cRes = await apiFetch("/api/comments");
      const eRes = await apiFetch("/api/contacts");
      if (cRes.ok) setAllComments(await cRes.json());
      if (eRes.ok) setAdminMessages(await eRes.json());
      fetchMedia();
    } catch (e) {
      console.error("Admin data loading error", e);
    }
  };

  const fetchMedia = async () => {
    try {
      setLoadingMedia(true);
      const res = await apiFetch("/api/media");
      if (res.ok) {
        setMediaList(await res.json());
      }
    } catch (e) {
      console.error("Failed to fetch media", e);
    } finally {
      setLoadingMedia(false);
    }
  };

  const fetchStories = async () => {
    try {
      setLoadingStories(true);
      const res = await apiFetch("/api/stories");
      if (res.ok) {
        setStoriesList(await res.json());
      }
    } catch (e) {
      console.error("Failed to fetch stories", e);
    } finally {
      setLoadingStories(false);
    }
  };

  const handleUploadMedia = async (file: File) => {
    const formData = new FormData();
    formData.append("file", file);
    try {
      setLoadingMedia(true);
      const headers = {} as any;
      if (activeUser) {
        headers["x-user-id"] = activeUser.id;
      }
      const res = await fetch("/api/upload", {
        method: "POST",
        headers,
        body: formData
      });
      if (res.ok) {
        triggerToast("File uploaded successfully into Media Library!");
        fetchMedia();
      } else {
        const err = await res.json();
        triggerToast(`Upload failed: ${err.error || "Unknown error"}`);
      }
    } catch (_) {
      triggerToast("Error uploading file.");
    } finally {
      setLoadingMedia(false);
    }
  };

  const handleDeleteMedia = async (fileName: string) => {
    if (!window.confirm(`Are you sure you want to permanently delete "${fileName}"?`)) {
      return;
    }
    try {
      const res = await apiFetch(`/api/media/${encodeURIComponent(fileName)}`, {
        method: "DELETE"
      });
      if (res.ok) {
        triggerToast("Media file deleted permanently!");
        fetchMedia();
      } else {
        const err = await res.json();
        triggerToast(`Delete failed: ${err.error || "Unknown error"}`);
      }
    } catch (_) {
      triggerToast("Network error deleting file.");
    }
  };

  const handleCreateStory = async (storyData: any) => {
    try {
      const res = await apiFetch("/api/stories", {
        method: "POST",
        body: JSON.stringify(storyData)
      });
      if (res.ok) {
        triggerToast("Successfully saved and registered Web Story!");
        fetchStories();
      } else {
        const err = await res.json();
        throw new Error(err.error || "Failed to create story");
      }
    } catch (e: any) {
      console.error(e);
      triggerToast(`Create error: ${e.message}`);
    }
  };

  const handleUpdateStory = async (id: string, storyData: any) => {
    try {
      const res = await apiFetch(`/api/stories/${id}`, {
        method: "PUT",
        body: JSON.stringify(storyData)
      });
      if (res.ok) {
        triggerToast("Successfully updated Web Story and re-indexed XML!");
        fetchStories();
      } else {
        const err = await res.json();
        throw new Error(err.error || "Failed to update story");
      }
    } catch (e: any) {
      console.error(e);
      triggerToast(`Update error: ${e.message}`);
    }
  };

  const handleDeleteStory = async (id: string) => {
    if (!window.confirm("Are you sure you want to permanently delete this Web Story? This will remove it from sitemaps immediately.")) {
      return;
    }
    try {
      const res = await apiFetch(`/api/stories/${id}`, {
        method: "DELETE"
      });
      if (res.ok) {
        triggerToast("Deleted Web Story and removed sitemap indexes.");
        fetchStories();
      } else {
        const err = await res.json();
        throw new Error(err.error || "Failed to delete story");
      }
    } catch (e: any) {
      console.error(e);
      triggerToast(`Delete error: ${e.message}`);
    }
  };

  // Perform quick simulated login
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError("");
    if (!loginEmail.trim()) {
      setLoginError("Please enter an email address");
      return;
    }
    if (!loginPassword.trim()) {
      setLoginError("Please enter your password");
      return;
    }

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: loginEmail, password: loginPassword })
      });

      if (res.ok) {
        const data = await res.json();
        setActiveUser(data.user);
        localStorage.setItem("blog_active_user", JSON.stringify(data.user));
        setShowLoginModal(false);
        setLoginEmail("");
        setLoginPassword("");
        triggerToast(`Signed in successfully as ${data.user.username} (${data.user.role.toUpperCase()})`);
        if (data.user && data.user.role === "admin") {
          setShowAdminStatusPopup(true);
        }
      } else {
        const err = await res.json();
        setLoginError(err.error || "Login failed");
      }
    } catch (err) {
      setLoginError("Server unavailable.");
    }
  };

  // Perform password restore using email and Authenticator code
  const handleRestorePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError("");

    if (!restoreEmail.trim()) {
      setLoginError("Please enter your registered email address");
      return;
    }
    if (!restoreCode.trim()) {
      setLoginError("Please enter your 6-digit Authenticator verification code");
      return;
    }
    if (!restoreNewPassword.trim()) {
      setLoginError("Please enter a new password");
      return;
    }

    try {
      const res = await fetch("/api/auth/restore-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: restoreEmail,
          authenticatorCode: restoreCode,
          newPassword: restoreNewPassword
        })
      });

      if (res.ok) {
        const data = await res.json();
        triggerToast("Password successfully restored! Please log in with your new password.");
        setAuthMode("login");
        setLoginEmail(restoreEmail);
        setLoginPassword(restoreNewPassword);
        
        // Clear restore fields
        setRestoreEmail("");
        setRestoreCode("");
        setRestoreNewPassword("");
      } else {
        const err = await res.json();
        setLoginError(err.error || "Password restore failed");
      }
    } catch (err) {
      setLoginError("Server unavailable.");
    }
  };

  const handleLogout = () => {
    setActiveUser(null);
    localStorage.removeItem("blog_active_user");
    setCurrentTab("home");
    setSelectedPost(null);
    triggerToast("Logged out successfully");
  };

  // Submit Comments
  const fetchComments = async (postId: string) => {
    try {
      setLoadingComments(true);
      const res = await apiFetch(`/api/posts/${postId}/comments`);
      if (res.ok) {
        setPostComments(await res.json());
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingComments(false);
    }
  };

  // Trigger post click and load view
  const handleViewPost = (post: BlogPost) => {
    setSelectedPost(post);
    fetchComments(post.id);
    window.scrollTo(0, 0);
  };

  const handleLikePost = async (post: BlogPost) => {
    try {
      const res = await fetch(`/api/posts/${post.id}/like`, { method: "POST" });
      if (res.ok) {
        const data = await res.json();
        if (selectedPost && selectedPost.id === post.id) {
          setSelectedPost({ ...selectedPost, likes: data.likes });
        }
        setPosts(posts.map(p => p.id === post.id ? { ...p, likes: data.likes } : p));
        triggerToast("You liked this research publication!");
      }
    } catch (e) {
      console.error("Like post error: ", e);
    }
  };

  const handleCommentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPost) return;
    if (!commentName.trim() || !commentContent.trim()) {
      alert("Name and message are required.");
      return;
    }

    try {
      const payload = {
        authorName: commentName,
        content: commentContent,
        authorAvatar: activeUser?.avatar || ""
      };

      const res = await apiFetch(`/api/posts/${selectedPost.id}/comments`, {
        method: "POST",
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        setCommentContent("");
        setSubmitSuccess(true);
        fetchComments(selectedPost.id);
        
        // If writer is admin/author, comment is auto-approved, otherwise show moderate alert
        if (activeUser?.role === "admin" || (activeUser?.role === "author" && selectedPost.author.name === activeUser.username)) {
          triggerToast("Comment posted!");
        } else {
          triggerToast("Comment submitted for Administrator review.");
        }

        setTimeout(() => setSubmitSuccess(false), 8000);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleFlagComment = (comment: Comment) => {
    setCommentToFlag(comment);
    setFlagReasonText("");
  };

  const submitCommentFlag = async () => {
    if (!commentToFlag) return;
    try {
      setIsFlagging(true);
      const res = await apiFetch(`/api/comments/${commentToFlag.id}/flag`, {
        method: "POST",
        body: JSON.stringify({ reason: flagReasonText })
      });
      if (res.ok) {
        triggerToast("Comment reported for moderation successfully.");
        if (selectedPost) {
          fetchComments(selectedPost.id);
        }
        setCommentToFlag(null);
        setFlagReasonText("");
      } else {
        triggerToast("Failed to report comment.");
      }
    } catch (err) {
      console.error(err);
      triggerToast("Error sending flag report.");
    } finally {
      setIsFlagging(false);
    }
  };

  // Contact form Submission
  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setContactSuccess("");
    if (!contactForm.name || !contactForm.email || !contactForm.message) {
      alert("Please fill in required fields.");
      return;
    }

    try {
      setContactLoading(true);
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(contactForm)
      });
      if (res.ok) {
        setContactSuccess("Your ecosystem message has been logged cleanly in our admin files. We will review and reply swiftly!");
        setContactForm({ name: "", email: "", subject: "", message: "" });
      }
    } catch (e) {
      console.error(e);
    } finally {
      setContactLoading(false);
    }
  };

  // Post Creator / Updater controller
  const handleOpenCreateModal = () => {
    setIsEditing(false);
    setEditPostId(null);
    setPostForm({
      title: "",
      slug: "",
      excerpt: "",
      content: "",
      coverImage: "https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=800&q=80",
      coverAlt: "",
      category: "SPECIES",
      published: true,
      metaTitle: "",
      metaDescription: ""
    });
    setPostFormError("");
    setShowPostModal(true);
  };

  const handleOpenEditModal = (post: BlogPost) => {
    setIsEditing(true);
    setEditPostId(post.id);
    setPostForm({
      title: post.title,
      slug: post.slug,
      excerpt: post.excerpt || "",
      content: post.content,
      coverImage: post.coverImage,
      coverAlt: post.coverAlt || "",
      category: post.category,
      published: post.published,
      metaTitle: post.metaTitle || post.title,
      metaDescription: post.metaDescription || post.excerpt || ""
    });
    setPostFormError("");
    setShowPostModal(true);
  };

  const handleSavePost = async (e: React.FormEvent) => {
    e.preventDefault();
    setPostFormError("");

    if (!postForm.title.trim() || !postForm.content.trim()) {
      setPostFormError("Title and content are required.");
      return;
    }

    if (!postForm.coverAlt || !postForm.coverAlt.trim()) {
      setPostFormError("Alternative accessibility text (Alt Text) is mandatory for the blog cover image.");
      return;
    }

    try {
      const url = isEditing ? `/api/posts/${editPostId}` : `/api/posts`;
      const method = isEditing ? "PUT" : "POST";
      
      const payload = {
        title: postForm.title,
        slug: postForm.slug,
        excerpt: postForm.excerpt,
        content: postForm.content,
        coverImage: postForm.coverImage,
        coverAlt: postForm.coverAlt,
        category: postForm.category,
        published: postForm.published,
        metaTitle: postForm.metaTitle,
        metaDescription: postForm.metaDescription
      };

      const res = await apiFetch(url, {
        method,
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        setShowPostModal(false);
        triggerToast(isEditing ? "Ecological research article updated!" : "New ecological publication created!");
        fetchPosts();
        if (activeUser?.role === "admin" || activeUser?.role === "author") {
          fetchAnalytics();
        }
        if (activeUser?.role === "admin") {
          fetchAdminData();
        }
      } else {
        const err = await res.json();
        setPostFormError(err.error || "Failed to commit changes");
      }
    } catch (err) {
      setPostFormError("Server connection failed.");
    }
  };

  const handleDeletePost = async (postId: string) => {
    if (!confirm("Are you absolutely sure you want to delete this publication? All associated reader comments will be erased.")) {
      return;
    }

    try {
      const res = await apiFetch(`/api/posts/${postId}`, { method: "DELETE" });
      if (res.ok) {
        triggerToast("Publication removed successfully.");
        fetchPosts();
        if (activeUser?.role === "admin" || activeUser?.role === "author") {
          fetchAnalytics();
        }
        if (activeUser?.role === "admin") {
          fetchAdminData();
        }
      }
    } catch (e) {
      console.error("Delete failed:", e);
    }
  };

  // Support cursor text formatting insertion for Rich Text toolbar
  const insertTextAtCursor = (
    textareaRef: React.RefObject<HTMLTextAreaElement | null>,
    startTag: string,
    endTag: string,
    onValueChange: (val: string) => void,
    currentValue: string
  ) => {
    const el = textareaRef.current;
    if (!el) return;

    const start = el.selectionStart;
    const end = el.selectionEnd;
    const text = el.value;

    const selectedText = text.substring(start, end);
    const replacement = startTag + selectedText + endTag;

    const newValue = text.substring(0, start) + replacement + text.substring(end);
    onValueChange(newValue);

    // Reposition cursor inside/after the tags
    setTimeout(() => {
      el.focus();
      el.setSelectionRange(start + startTag.length, start + startTag.length + selectedText.length);
    }, 0);
  };

  // Projects CRUD Actions
  const handleOpenCreateProjectModal = () => {
    setIsEditingProject(false);
    setEditProjectId(null);
    setProjectForm({
      title: "",
      description: "",
      category: "Conservation",
      image: "",
      imageAlt: ""
    });
    setProjectFormError("");
    setProjectEditorTab("write");
    setShowProjectModal(true);
  };

  const handleOpenEditProjectModal = (prj: Project) => {
    setIsEditingProject(true);
    setEditProjectId(prj.id);
    setProjectForm({
      title: prj.title,
      description: prj.description,
      category: prj.category,
      image: prj.image,
      imageAlt: prj.imageAlt || ""
    });
    setProjectFormError("");
    setProjectEditorTab("write");
    setShowProjectModal(true);
  };

  const handleSaveProject = async (e: React.FormEvent) => {
    e.preventDefault();
    setProjectFormError("");

    if (!projectForm.title.trim() || !projectForm.description.trim()) {
      setProjectFormError("Project Title and Description/Scope are required.");
      return;
    }

    if (!projectForm.imageAlt || !projectForm.imageAlt.trim()) {
      setProjectFormError("Alternative accessibility text (Alt Text) is mandatory for the project showcase image.");
      return;
    }

    try {
      const url = isEditingProject ? `/api/projects/${editProjectId}` : `/api/projects`;
      const method = isEditingProject ? "PUT" : "POST";

      const res = await apiFetch(url, {
        method,
        body: JSON.stringify(projectForm)
      });

      if (res.ok) {
        setShowProjectModal(false);
        triggerToast(isEditingProject ? "Project records updated successfully!" : "New conservation program registered!");
        // Reload projects
        const pRes = await fetch("/api/projects");
        if (pRes.ok) setProjects(await pRes.json());
      } else {
        const err = await res.json();
        setProjectFormError(err.error || "Failed to commit project changes.");
      }
    } catch (err) {
      setProjectFormError("Server connection failed.");
    }
  };

  const handleDeleteProject = async (projectId: string) => {
    if (!confirm("Are you absolutely sure you want to retire this conservation project registry?")) {
      return;
    }

    try {
      const res = await apiFetch(`/api/projects/${projectId}`, { method: "DELETE" });
      if (res.ok) {
        triggerToast("Projects decommissioned successfully from central registers.");
        // Reload projects
        const pRes = await fetch("/api/projects");
        if (pRes.ok) setProjects(await pRes.json());
      } else {
        triggerToast("Failed to delete project.");
      }
    } catch (e) {
      console.error("Delete project failure:", e);
    }
  };

  const handleOpenCreateCategoryForm = () => {
    setCategoryForm({ name: "", slug: "", url: "", description: "" });
    setIsEditingCategory(false);
    setEditCategoryId(null);
    setCategoryFormError("");
    setCategoryEditorTab("write");
    setShowCategoryForm(true);
  };

  const handleOpenEditCategoryForm = (cat: Category) => {
    setCategoryForm({ name: cat.name, slug: cat.slug || "", url: cat.url || "", description: cat.description });
    setIsEditingCategory(true);
    setEditCategoryId(cat.id);
    setCategoryFormError("");
    setCategoryEditorTab("write");
    setShowCategoryForm(true);
  };

  const handleCreateOrUpdateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!categoryForm.name.trim()) {
      setCategoryFormError("Category name is required.");
      return;
    }

    try {
      const url = isEditingCategory ? `/api/categories/${editCategoryId}` : `/api/categories`;
      const method = isEditingCategory ? "PUT" : "POST";

      const res = await apiFetch(url, {
        method,
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          name: categoryForm.name.trim(),
          slug: categoryForm.slug.trim(),
          url: categoryForm.url.trim(),
          description: categoryForm.description.trim()
        })
      });

      if (res.ok) {
        triggerToast(isEditingCategory ? "Category modified successfully." : "Category registered successfully.");
        await fetchCategories();
        setCategoryForm({ name: "", slug: "", url: "", description: "" });
        setIsEditingCategory(false);
        setEditCategoryId(null);
        setShowCategoryForm(false);
      } else {
        const err = await res.json();
        setCategoryFormError(err.error || "Failed to commit category changes.");
      }
    } catch (err) {
      setCategoryFormError("Server connection failed.");
    }
  };

  const handleDeleteCategory = async (catId: string) => {
    if (!confirm("Are you absolutely sure you want to permanently delete this ecosystem category?")) {
      return;
    }

    try {
      const res = await apiFetch(`/api/categories/${catId}`, { method: "DELETE" });
      if (res.ok) {
        triggerToast("Category deleted successfully from central registers.");
        await fetchCategories();
      } else {
        triggerToast("Failed to delete category.");
      }
    } catch (e) {
      console.error("Delete category failure:", e);
    }
  };



  // Comment admin controls
  const handleApproveComment = async (commentId: string, newState: boolean) => {
    try {
      const res = await apiFetch(`/api/comments/${commentId}/approve`, {
        method: "PUT",
        body: JSON.stringify({ approved: newState })
      });
      if (res.ok) {
        triggerToast(newState ? "Comment approved!" : "Comment unapproved!");
        fetchAdminData();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleClearCommentFlag = async (commentId: string) => {
    try {
      const res = await apiFetch(`/api/comments/${commentId}/clear-flag`, {
        method: "PUT"
      });
      if (res.ok) {
        triggerToast("Report cleared! Comment remains listed.");
        fetchAdminData();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleDeleteComment = async (commentId: string) => {
    if (!confirm("Remove this comment? This action is permanent.")) return;
    try {
      const res = await apiFetch(`/api/comments/${commentId}`, { method: "DELETE" });
      if (res.ok) {
        triggerToast("Comment deleted.");
        fetchAdminData();
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Sovereign Pages editor handlers
  const handleSelectPageToEdit = (pageKey: string) => {
    setSelectedEditPage(pageKey);
    setEditorContent(pagesContent[pageKey] || "");
  };

  const handleSavePageContent = async () => {
    if (!activeUser || activeUser.role !== "admin") {
      triggerToast("Permission denied: Admin credentials required.");
      return;
    }
    try {
      setSavingPage(true);
      const res = await fetch(`/api/pages/${selectedEditPage}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "x-user-id": activeUser.id
        },
        body: JSON.stringify({ content: editorContent })
      });

      if (res.ok) {
        setPagesContent(prev => ({
          ...prev,
          [selectedEditPage]: editorContent
        }));
        triggerToast(`Successfully committed ${selectedEditPage.toUpperCase()} page contents.`);
      } else {
        const errData = await res.json();
        triggerToast(errData.error || "Failed to update page contents.");
      }
    } catch (err) {
      console.error(err);
      triggerToast("Transmission error saving dynamic page contents.");
    } finally {
      setSavingPage(false);
    }
  };

  const handleInsertHtmlTag = (tagOpen: string, tagClose: string) => {
    const textarea = pageEditorContentRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const text = textarea.value;
    const selectedText = text.substring(start, end);
    const replacement = tagOpen + (selectedText || "text") + tagClose;
    
    const newValue = text.substring(0, start) + replacement + text.substring(end);
    setEditorContent(newValue);
    
    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(start + tagOpen.length, start + tagOpen.length + (selectedText || "text").length);
    }, 50);
  };

  // Quick title autocomplete custom slug builder helper
  const handleTitleChangeForSlug = (value: string) => {
    setPostForm(prev => {
      const derivedSlug = value
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");
      return {
        ...prev,
        title: value,
        slug: prev.slug === "" || prev.slug === (prev.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "")) ? derivedSlug : prev.slug,
        metaTitle: prev.metaTitle === "" || prev.metaTitle === prev.title ? value : prev.metaTitle
      };
    });
  };

  // Standard static classifications
  const NAV_LINKS = [
    { label: "Home", tab: "home" as const },
    { label: "About", tab: "about" as const },
    { label: "Projects", tab: "projects" as const },
    { label: "Services", tab: "services" as const },
    { label: "Blogs", tab: "blogs" as const },
    { label: "Contact", tab: "contact" as const },
    ...(activeUser?.role === "admin" ? [{ label: "Rich Editor 🛠️", tab: "page-editor" as const }] : [])
  ];

  // Filters blogs
  const filteredPosts = posts.filter(post => {
    const postCatUpper = post.category.toUpperCase();
    const matchedCategoryObj = categories.find(c => c.name.toUpperCase() === postCatUpper);
    const matchesCategory = selectedCategory === "ALL" || 
      postCatUpper === selectedCategory.toUpperCase() ||
      (matchedCategoryObj && matchedCategoryObj.slug.toUpperCase() === selectedCategory.toUpperCase());
    const matchesSearch = searchQuery.trim() === "" || 
      post.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      post.excerpt.toLowerCase().includes(searchQuery.toLowerCase()) ||
      post.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
      post.author.name.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  // Dynamic Narrative content renderer for 1200+ word sections
  const DynamicNarrativeSection = ({ pageKey }: { pageKey: string }) => {
    const rawContent = pagesContent[pageKey];
    if (loadingPages) {
      return (
        <div className="bg-white dark:bg-[#1a1b18] rounded-2xl border border-neutral-200 dark:border-neutral-800 p-8 animate-pulse space-y-4 my-8">
          <div className="h-6 bg-neutral-200 dark:bg-neutral-800 rounded w-1/4" />
          <div className="h-4 bg-neutral-200 dark:bg-neutral-800 rounded w-full" />
          <div className="h-4 bg-neutral-200 dark:bg-neutral-800 rounded w-5/6" />
        </div>
      );
    }
    
    if (!rawContent) return null;
    
    return (
      <div className="translucent-card bg-neutral-100/15 dark:bg-black/10 backdrop-blur-md rounded-3xl border border-neutral-200/35 dark:border-neutral-800/25 p-6 sm:p-10 shadow-xs my-8 transition-all duration-300">
        <article 
          className="prose dark:prose-invert max-w-none text-neutral-700 dark:text-neutral-300 space-y-6 select-text text-sm sm:text-base leading-relaxed
                     prose-headings:font-display prose-headings:font-black prose-headings:tracking-tight prose-headings:text-neutral-950 dark:prose-headings:text-white
                     prose-h3:text-lg sm:prose-h3:text-xl prose-h3:mt-8 prose-h3:mb-4
                     prose-p:leading-relaxed prose-p:mb-5 
                     prose-blockquote:border-l-4 prose-blockquote:border-[#ff5f00] prose-blockquote:pl-4 prose-blockquote:italic prose-blockquote:my-6 prose-blockquote:text-neutral-500 dark:prose-blockquote:text-neutral-400
                     prose-ul:list-disc prose-ul:pl-6 prose-ul:my-5 prose-ul:space-y-1.5
                     prose-code:bg-neutral-100 dark:prose-code:bg-neutral-800 prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded prose-code:font-mono prose-code:text-xs"
          dangerouslySetInnerHTML={{ __html: rawContent }}
        />
      </div>
    );
  };

  return (
    <div className={`min-h-screen ${isDark ? "bg-[#141513] text-[#d1d5db]" : "bg-[#FFFEF2] text-[#1a1a1a]"} flex flex-col selection:bg-brand-yellow font-sans transition-colors duration-200`}>
      
      {/* Dynamic SEO Meta and JSON-LD Structured Data Hydrator */}
      <DynamicSEOTags
        selectedPost={selectedPost}
        selectedStory={selectedStoryForReader}
        currentTab={currentTab}
        categories={categories}
        projects={projects}
      />

      {/* Dynamic full-screen Web Story Slide Player */}
      <WebStoryPlayer
        story={selectedStoryForReader}
        onClose={() => setSelectedStoryForReader(null)}
        onLikeUpdate={(storyId, newLikes) => {
          setStoriesList((prev) =>
            prev.map((s) => (s.id === storyId ? { ...s, likes: newLikes } : s))
          );
        }}
      />
      
      {/* Dynamic Action Toast Alert */}
      {toastMessage && (
        <div className="fixed top-20 right-6 z-50 bg-neutral-900 border border-neutral-700/60 dark:bg-neutral-800 text-white rounded-xl shadow-2xl p-4 flex items-center gap-3 max-w-sm animate-bounce text-xs font-semibold">
          <Sparkles className="text-[#ff5f00] shrink-0 h-4 w-4" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Scroll-based Reading Progress Bar for Single Blog view */}
      {selectedPost && (
        <div className="fixed top-0 left-0 w-full h-[4px] bg-neutral-200/20 dark:bg-neutral-800/30 z-50">
          <div 
            className="h-full bg-[#ff5f00] transition-all duration-75 shadow-[0_2px_8px_rgba(255,95,0,0.5)]"
            style={{ width: `${scrollProgress}%` }}
          />
        </div>
      )}

      {/* HEADER NAVIGATION */}
      <header className="sticky top-0 z-45 bg-white dark:bg-[#1a1b18] border-b-2 border-[#ff5f00] shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between">
          
          {/* Logo Brand with Spartan Font */}
          <div 
            onClick={() => { setCurrentTab("home"); setSelectedPost(null); }}
            className="flex items-center gap-2.5 cursor-pointer group"
          >
            {appLogo ? (
              <img 
                src={appLogo} 
                alt="Logo" 
                className="h-11 w-auto max-w-[120px] object-contain rounded-lg transition-transform group-hover:scale-105"
                referrerPolicy="no-referrer"
              />
            ) : (
              <div className="h-11 w-11 rounded-lg bg-[#ff5f00] text-white flex items-center justify-center font-black text-md shadow-sm shadow-[#ff5f00]/30 transition-transform group-hover:scale-105">
                SE
              </div>
            )}
            <div>
              <span className="font-display font-black text-xl sm:text-2xl tracking-tight text-neutral-900 group-hover:text-brand-red transition-colors dark:text-white uppercase">
                Shrawan Effects
              </span>
              <span className="block text-[9px] uppercase tracking-[0.15em] font-semibold text-brand-orange -mt-1">
                Everything about Technology
              </span>
            </div>
          </div>

          {/* Desktop Navigation links */}
          <nav className="hidden md:flex items-center gap-6 text-[11px] font-bold uppercase tracking-widest">
            {NAV_LINKS.map(link => {
              const isActive = currentTab === link.tab && !selectedPost;
              return (
                <button
                  key={link.tab}
                  onClick={() => {
                    setCurrentTab(link.tab);
                    setSelectedPost(null);
                  }}
                  className={`py-2 transition-all relative font-extrabold cursor-pointer ${
                    isActive 
                      ? "text-[#ff5f00]" 
                      : "text-neutral-900 dark:text-white hover:text-[#ff5f00] dark:hover:text-[#ff5f00]"
                  }`}
                >
                  {link.label}
                  {isActive && (
                    <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#ff5f00]" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Authentic Role Auth Controls */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Design theme selector */}
            <button 
              type="button"
              onClick={() => setIsDark(!isDark)}
              className="p-2 bg-neutral-100 dark:bg-[#232521] text-neutral-700 dark:text-neutral-300 rounded-full hover:text-[#ff5f00] dark:hover:text-[#ff5f00] transition-colors cursor-pointer border border-neutral-200 dark:border-neutral-750"
              title="Toggle Light / Dark Eye Suite Mode"
            >
              {isDark ? <Sun className="h-4.5 w-4.5 text-amber-500" /> : <Moon className="h-4.5 w-4.5 text-indigo-500" />}
            </button>

            {/* Mobile Menu Toggle button */}
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="md:hidden p-2 bg-neutral-100 dark:bg-[#232521] text-neutral-700 dark:text-neutral-300 rounded-full hover:text-[#ff5f00] dark:hover:text-[#ff5f00] transition-colors cursor-pointer border border-neutral-200 dark:border-neutral-750"
              title="Toggle Menu"
            >
              {isMobileMenuOpen ? <X className="h-4.5 w-4.5" /> : <Menu className="h-4.5 w-4.5" />}
            </button>

            {activeUser ? (
              <div className="flex items-center gap-2 bg-neutral-100/80 p-1.5 pr-3 rounded-full border border-neutral-200">
                <img 
                  src={activeUser.avatar} 
                  alt={activeUser.username}
                  className="h-8 w-8 rounded-full object-cover shadow-inner shrink-0" 
                />
                <div className="text-left text-xs shrink-0 max-w-[80px] sm:max-w-none">
                  <span className="block font-semibold text-neutral-900 truncate">
                    {activeUser.username}
                  </span>
                  <span className="block text-[9px] -mt-0.5 text-brand-orange uppercase font-black tracking-wider">
                    {activeUser.role}
                  </span>
                </div>
                
                {/* Dashboard Shortcut link */}
                {(activeUser.role === "admin" || activeUser.role === "author") && (
                  <button
                    onClick={() => { setCurrentTab("dashboard"); setSelectedPost(null); }}
                    className={`ml-2 p-1.5 rounded-full text-neutral-500 transition-colors hover:bg-neutral-200 hover:text-neutral-950 ${currentTab === "dashboard" ? "bg-white text-brand-orange shadow-xs" : ""}`}
                    title="Control Panel Dashboard"
                  >
                    <Settings className="h-4 w-4" />
                  </button>
                )}

                <button
                  onClick={handleLogout}
                  className="p-1.5 text-neutral-400 hover:text-red-600 rounded-full hover:bg-neutral-200 transition-colors"
                  title="Logout"
                >
                  <LogOut className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <button
                onClick={() => setShowLoginModal(true)}
                className="bg-[#ff5f00] hover:bg-[#ff8c00] text-white font-bold text-[11px] uppercase tracking-wider px-5 py-2.5 rounded-full shadow-xs transition-all cursor-pointer inline-flex items-center gap-1.5"
              >
                <User className="h-3.5 w-3.5" />
                Admin Login
              </button>
            )}
          </div>

        </div>
      </header>

      {/* MOBILE INTERACTIVE NAVIGATION DROPDOWN */}
      {isMobileMenuOpen && (
        <div className="md:hidden bg-white dark:bg-[#1a1b18] border-b-2 border-[#ff5f00] px-4 py-4 space-y-2 select-none shadow-md animate-fade-in relative z-40">
          <nav className="flex flex-col gap-1.5 text-xs font-bold uppercase tracking-widest">
            {NAV_LINKS.map(link => {
              const isActive = currentTab === link.tab && !selectedPost;
              return (
                <button
                  key={link.tab}
                  onClick={() => {
                    setCurrentTab(link.tab);
                    setSelectedPost(null);
                    setIsMobileMenuOpen(false);
                  }}
                  className={`w-full text-left py-2 px-3 rounded-lg transition-all font-extrabold cursor-pointer ${
                    isActive 
                      ? "bg-[#ff5f00]/10 text-[#ff5f00]" 
                      : "text-neutral-900 dark:text-white hover:bg-neutral-100 dark:hover:bg-neutral-900 hover:text-[#ff5f00]"
                  }`}
                >
                  {link.label}
                </button>
              );
            })}
          </nav>
        </div>
      )}

      {/* MOBILE BAR BANNER */}
      {activeUser && (
        <div className="md:hidden bg-neutral-900 text-neutral-300 text-xs py-2 px-4 flex items-center justify-between gap-1.5">
          <div className="flex items-center gap-1 truncate">
            <span className="text-[10px] bg-brand-orange/80 text-white font-bold uppercase py-0.5 px-1.5 rounded">
              {activeUser.role} Active
            </span>
            <span className="truncate">Perms enabled</span>
          </div>
          <button 
            onClick={() => { setCurrentTab("dashboard"); setSelectedPost(null); }}
            className="text-brand-yellow underline font-semibold shrink-0"
          >
            Access Controls Dashboard →
          </button>
        </div>
      )}

      {/* RENDER PAGES CONTENT CONTAINER */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        
        {/* VIEWING SINGLE POST VIEW (STYLING DESIGN: SINGLE-PAGE-1.PNG COMPLIANT) */}
        {selectedPost ? (
          <div className="max-w-4xl mx-auto animate-fade-in">
            {/* Nav back */}
            <button
              onClick={() => setSelectedPost(null)}
              className="mb-8 text-neutral-500 hover:text-neutral-900 font-semibold flex items-center gap-1 text-sm bg-neutral-100 hover:bg-neutral-200 py-2 px-4 rounded-lg transition-colors w-max cursor-pointer"
            >
              ← Back to Publications
            </button>

            {/* SEO Real-time Meta Panel Mock (Extremely useful for Author/Admin test view) */}
            {(activeUser?.role === "admin" || activeUser?.role === "author") && (
              <div className="bg-neutral-900 text-neutral-300 rounded-xl p-4 mb-6 border border-neutral-700/40 shadow-xs text-xs">
                <div className="flex items-center justify-between border-b border-neutral-800 pb-2 mb-2">
                  <div className="flex items-center gap-1.5 font-bold text-brand-yellow">
                    <Sliders className="h-3.5 w-3.5" />
                    SEO PREVIEW PANEL (Active Author view)
                  </div>
                  <span className="text-[10px] text-neutral-500 font-mono">APP Route: /blogs/{selectedPost.slug}</span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <span className="block text-neutral-400 font-mono font-semibold">Meta Custom Title:</span>
                    <p className="text-white font-medium">{selectedPost.metaTitle || selectedPost.title}</p>
                  </div>
                  <div>
                    <span className="block text-neutral-400 font-mono font-semibold">Meta Custom Description:</span>
                    <p className="text-white font-medium truncate">{selectedPost.metaDescription || selectedPost.excerpt}</p>
                  </div>
                </div>
                <div className="mt-3 flex gap-2 justify-end">
                  <button
                    onClick={() => handleOpenEditModal(selectedPost)}
                    className="bg-brand-orange text-white text-[10px] font-bold px-2.5 py-1 rounded hover:bg-brand-red transition-all"
                  >
                    Adjust SEO / Post Metadata
                  </button>
                </div>
              </div>
            )}

            {/* Main Single Blog Layout */}
            <article className="bg-[#fdfdfb] rounded-2xl border border-neutral-200 overflow-hidden shadow-sm">
              {/* Category flag */}
              <div className="px-8 pt-8">
                <span 
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedCategory(selectedPost.category.toUpperCase());
                    setSearchQuery("");
                    setSelectedPost(null);
                    setCurrentTab("blogs");
                  }}
                  className="inline-block bg-brand-yellow/30 hover:bg-brand-orange/20 text-brand-orange text-xs font-bold uppercase py-1 px-3 rounded-full mb-4 cursor-pointer transition-all duration-200 hover:scale-105 active:scale-95 animate-slide-up select-none"
                >
                  {selectedPost.category}
                </span>
                <h1 className="font-display font-black text-3xl sm:text-4xl text-neutral-950 tracking-tight leading-tight mb-4">
                  {selectedPost.title}
                </h1>

                {/* Sub Metadata Strip */}
                <div className="flex flex-wrap items-center gap-2 sm:gap-6 text-xs text-neutral-500 pb-6 border-b border-neutral-100 mb-6 font-medium">
                  <span 
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedCategory("ALL");
                      setSearchQuery(selectedPost.author.name);
                      setSelectedPost(null);
                      setCurrentTab("blogs");
                    }}
                    className="flex items-center gap-1 text-neutral-900 dark:text-neutral-300 hover:text-brand-orange dark:hover:text-brand-orange transition-colors cursor-pointer animate-slide-up [animation-delay:100ms] select-none"
                  >
                    <AppUserIcon className="h-3.5 w-3.5 text-neutral-500" />
                    By <span className="font-semibold text-neutral-800 dark:text-neutral-100 underline decoration-dotted decoration-neutral-400 hover:text-brand-orange">{selectedPost.author.name}</span> <span className="text-[10px] text-neutral-500 dark:text-neutral-400">({selectedPost.author.role})</span>
                  </span>
                  <span>Published: <span className="font-semibold">{selectedPost.createdAt}</span></span>
                  <span>Read length: <span className="font-semibold">{selectedPost.readingTime}</span></span>
                  <span>Views: <span className="font-semibold text-neutral-700">{selectedPost.views}</span></span>
                </div>
              </div>

              {/* Cover Photo */}
              <div className="h-[260px] sm:h-[450px] w-full relative overflow-hidden bg-neutral-900">
                <img 
                  src={selectedPost.coverImage} 
                  alt={selectedPost.coverAlt || selectedPost.title}
                  className="w-full h-full object-cover object-center" 
                />
              </div>

              {/* Publication Body Content */}
              <div className="p-6 sm:p-10">
                <div 
                  className="prose max-w-none text-neutral-700 text-base sm:text-lg leading-relaxed space-y-6"
                  dangerouslySetInnerHTML={{ __html: selectedPost.content }}
                />

                {/* Like / Interactions element */}
                <div className="mt-12 pt-8 border-t border-neutral-100 flex items-center justify-between flex-wrap gap-4">
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => handleLikePost(selectedPost)}
                      className="bg-red-50 hover:bg-red-100 active:scale-95 text-red-600 h-12 w-12 rounded-full flex items-center justify-center border border-red-200/50 transition-all"
                      title="Like wildlife research"
                    >
                      <Heart className="h-5.5 w-5.5 fill-current" />
                    </button>
                    <div>
                      <span className="block font-semibold text-neutral-900 text-sm">
                        {selectedPost.likes} researchers loved this publication
                      </span>
                      <span className="block text-xs text-neutral-400">
                        Likes represent community verified data checks.
                      </span>
                    </div>
                  </div>

                  <div className="text-xs text-neutral-400 bg-neutral-50 p-3 rounded-lg border border-neutral-200/60 font-medium">
                    🔍 SEO Slug: <span className="font-bold text-neutral-600 font-mono">/blogs/{selectedPost.slug}</span>
                  </div>
                </div>
              </div>
            </article>

            {/* HIGH FIDELITY COMMENTS HUB */}
            <section className="mt-10 bg-white rounded-2xl border border-neutral-200 p-6 sm:p-8 shadow-xs">
              <div className="flex items-center justify-between border-b border-neutral-100 pb-4 mb-6">
                <h3 className="font-display font-black text-xl text-neutral-900 flex items-center gap-2">
                  <MessageSquare className="h-5 w-5 text-brand-orange" />
                  Ecosystem Discussion ({postComments.length})
                </h3>
                <span className="text-xs text-neutral-400 font-semibold uppercase tracking-wider">
                  Approved Comments Only
                </span>
              </div>

              {/* Comments Submission Form */}
              <form onSubmit={handleCommentSubmit} className="bg-neutral-50 hover:bg-neutral-50/80 transition-all rounded-xl p-5 border border-neutral-200 mb-8">
                <h4 className="font-display font-bold text-sm text-neutral-800 uppercase tracking-wider mb-3">
                  Submit Research Reply / Comment
                </h4>
                
                {submitSuccess && (
                  <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-4 rounded-lg mb-4 text-xs font-semibold flex items-center gap-2 animate-bounce">
                    <Check className="h-4 w-4 shrink-0 text-emerald-600" />
                    Comments require Administrative verification! Since reader security moderation is enabled, an admin will audit and approve it shortly.
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                  <div>
                    <label className="block text-xs font-bold text-neutral-600 uppercase tracking-wider mb-1">Your Name *</label>
                    <input 
                      type="text" 
                      required
                      placeholder="e.g. Dr. Jane Smith"
                      value={commentName}
                      onChange={(e) => setCommentName(e.target.value)}
                      className="w-full bg-white border border-neutral-300 rounded-lg py-2 px-3 focus:outline-hidden focus:border-brand-orange text-sm font-medium"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-xs font-bold text-neutral-600 uppercase tracking-wide mb-1">Authentic Avatar URL (Optional)</label>
                    <input 
                      type="url" 
                      placeholder="https://images.unsplash.com/photo-..."
                      className="w-full bg-white border border-[#cccccc] rounded-lg py-2 px-3 focus:outline-hidden focus:border-[#ff8c00] text-sm font-medium text-neutral-600 truncate"
                    />
                  </div>
                </div>

                <div className="mb-4">
                  <label className="block text-xs font-bold text-neutral-600 uppercase tracking-wider mb-1">Your Remark / Comment *</label>
                  <textarea 
                    rows={3}
                    required
                    placeholder="Write a constructive, peer-reviewed ecosystem comment..."
                    value={commentContent}
                    onChange={(e) => setCommentContent(e.target.value)}
                    className="w-full bg-white border border-neutral-300 rounded-lg py-2 px-3 focus:outline-hidden focus:border-brand-orange text-sm font-medium"
                  />
                </div>

                <div className="flex items-center justify-between flex-wrap gap-2">
                  <span className="text-[10px] text-neutral-400 font-semibold uppercase tracking-wider">
                    ⚡ Autocorrect & secure checks active
                  </span>
                  <button
                    type="submit"
                    className="bg-neutral-900 border border-neutral-950 hover:bg-neutral-850 hover:border-neutral-900 text-white font-bold text-xs uppercase tracking-wider py-2.5 px-6 rounded-lg pointer transition-all duration-200 transform active:scale-95 flex items-center gap-1.5"
                  >
                    <Send className="h-3 w-3" />
                    Submit Comment
                  </button>
                </div>
              </form>

              {/* Comments Timeline list */}
              {loadingComments ? (
                <div className="space-y-4">
                  <div className="h-14 bg-neutral-100 rounded-lg animate-pulse" />
                  <div className="h-14 bg-neutral-100 rounded-lg animate-pulse" />
                </div>
              ) : postComments.length === 0 ? (
                <div className="text-center py-10 border border-dashed border-neutral-200 rounded-xl bg-neutral-50/50">
                  <MessageSquare className="h-8 w-8 text-neutral-300 mx-auto mb-2" />
                  <p className="text-sm font-semibold text-neutral-500">No approved remarks yet.</p>
                  <p className="text-xs text-neutral-400 mt-1">Be the first to leave a verified discussion contribution!</p>
                </div>
              ) : (
                <div className="space-y-6">
                  {postComments.map(comment => (
                    <div 
                      key={comment.id}
                      className="flex gap-4 p-4 rounded-xl border border-neutral-100 bg-[#fbfbfa]/70"
                    >
                      <img 
                        src={comment.authorAvatar} 
                        alt={comment.authorName}
                        className="h-10 w-10 rounded-full object-cover shrink-0 shadow-inner" 
                        onError={(e) => {
                          e.currentTarget.src = "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&h=150&q=80"
                        }}
                      />
                      <div className="flex-1">
                        <div className="flex items-center justify-between gap-4">
                          <h5 className="text-sm font-semibold text-neutral-900">
                            {comment.authorName}
                          </h5>
                          <div className="flex items-center gap-3">
                            <span className="text-[10px] text-neutral-400 font-mono">
                              {new Date(comment.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                            </span>
                            {comment.flagged ? (
                              <span className="text-[9px] bg-red-50 text-red-600 font-bold uppercase tracking-wider px-2 py-0.5 rounded border border-red-200 inline-flex items-center gap-1" title={`Reason: ${comment.flagReason}`}>
                                <Flag className="h-2.5 w-2.5 fill-red-500" /> Reported
                              </span>
                            ) : (
                              <button
                                type="button"
                                onClick={() => handleFlagComment(comment)}
                                className="text-[9px] text-neutral-400 hover:text-red-500 font-bold uppercase tracking-wider py-1 px-2 hover:bg-red-50 rounded-lg transition-all inline-flex items-center gap-1 cursor-pointer"
                                title="Report this comment as spam or inappropriate"
                              >
                                <Flag className="h-2.5 w-2.5" /> Flag
                              </button>
                            )}
                          </div>
                        </div>
                        <p className="mt-1 text-sm text-neutral-600 leading-relaxed">
                          {comment.content}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        ) : (
          <div>
            
            {/* TAB: HOME VIEW */}
            {currentTab === "home" && (
              <div className="space-y-16 animate-fade-in">
                
                {/* Hero Section */}
                <div className="bg-neutral-900 text-white rounded-3xl overflow-hidden relative shadow-lg">
                  <div className="absolute inset-0 bg-cover bg-center brightness-[0.4]" style={{ backgroundImage: "url('https://images.unsplash.com/photo-1547471080-7cc2caa01a7e?auto=format&fit=crop&w=1600&q=85')" }} />
                  <div className="relative z-10 p-8 sm:p-14 lg:p-20 max-w-3xl space-y-6">
                    <span className="inline-block bg-[#ff5f00] text-white text-[11px] font-black tracking-widest uppercase px-3 py-1.5 rounded-md">
                      Official Research Center
                    </span>
                    <h1 className="font-display font-black text-4xl sm:text-5xl lg:text-6xl tracking-tight leading-tight">
                      Tracking wildlife behaviors, saving <span className="text-[#ffc300]">equatorial habitats</span>.
                    </h1>
                    <p className="text-neutral-300 text-sm sm:text-base lg:text-lg leading-relaxed font-sans max-w-xl">
                      Through spatial sensors, blue carbon offsets, and automated wildlife mapping databases, SAVANNAH delivers sovereign ecological data protection models across the world's most vulnerable territories.
                    </p>

                    {/* Integrated Search Bar inside Hero */}
                    <form 
                      onSubmit={(e) => {
                        e.preventDefault();
                        setSelectedCategory("ALL");
                        setSelectedPost(null);
                        setCurrentTab("blogs");
                      }}
                      className="max-w-md w-full bg-black/15 dark:bg-white/10 backdrop-blur-md rounded-2xl p-1.5 flex items-center border-2 border-[#ffc300]/50 dark:border-white/30 hover:border-[#ff5f00] dark:hover:border-white/50 shadow-lg focus-within:border-[#ff5f00] focus-within:ring-1 focus-within:ring-[#ff5f00] transition-all duration-300"
                    >
                      <div className="pl-3 text-white">
                        <Search className="h-4 w-4" />
                      </div>
                      <input 
                        type="text"
                        placeholder="Search publications, ecosystems, authors..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        style={{ color: "#ffffff" }}
                        className="w-full bg-transparent border-0 text-white placeholder-white/85 dark:placeholder-neutral-300 text-sm py-2 px-3 focus:outline-hidden focus:ring-0 font-medium"
                      />
                      <button 
                        type="submit"
                        className="bg-[#ffd450] hover:bg-[#ff5f00] text-[#1a1a1a] hover:text-white font-display font-black text-xs uppercase px-5 py-2.5 rounded-xl transition-all duration-200 hover:scale-105 active:scale-95 cursor-pointer shadow-xs whitespace-nowrap"
                      >
                        Search
                      </button>
                    </form>

                    <div className="flex flex-wrap gap-4 pt-2">
                       <button 
                        onClick={() => setCurrentTab("blogs")}
                        className="bg-[#ffd450] text-[#1a1a1a] font-display font-black uppercase text-xs tracking-wider px-7 py-3.5 rounded-xl hover:bg-[#ff5f00] hover:text-white hover:scale-105 hover:shadow-lg hover:shadow-orange-500/20 active:scale-95 transition-all duration-300 cursor-pointer flex items-center gap-1.5"
                      >
                        Explore Research Blogs →
                      </button>
                      <button 
                        onClick={() => setCurrentTab("contact")}
                        className="bg-transparent hover:bg-white/15 text-white border-2 border-white/40 font-display font-black uppercase text-xs tracking-wider px-7 py-3.5 rounded-xl transition-all cursor-pointer hover:scale-103 duration-300"
                      >
                        File Ecological Advisory inquiry
                      </button>
                    </div>
                  </div>
                </div>

                {/* Core Ecological Statistics Summary Line */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  <div className="bg-[#ffd400] text-[#1a1a1a] p-6 rounded-xl border border-black/10 flex flex-col justify-between h-40">
                    <div>
                      <span className="block text-[10px] uppercase font-black tracking-widest opacity-70">Acres Protected</span>
                      <span className="block text-4xl font-display font-black leading-none mt-2">4.2M</span>
                    </div>
                    <div className="text-[11px] font-medium opacity-60 mt-3 border-t border-black/10 pt-2 shrink-0">
                      East Africa & Reef zones
                    </div>
                  </div>

                  <div className="bg-[#ffc300] text-[#1a1a1a] p-6 rounded-xl border border-black/10 flex flex-col justify-between h-40">
                    <div>
                      <span className="block text-[10px] uppercase font-black tracking-widest opacity-70">Acoustic Sensors</span>
                      <span className="block text-4xl font-display font-black leading-none mt-2">180+</span>
                    </div>
                    <div className="text-[11px] font-medium opacity-60 mt-3 border-t border-black/10 pt-2 shrink-0">
                      Realtime species tracking
                    </div>
                  </div>

                  <div className="bg-[#ff8c00] text-white p-6 rounded-xl border border-black/10 flex flex-col justify-between h-40">
                    <div>
                      <span className="block text-[10px] uppercase font-black tracking-widest opacity-80">Carbon Offset Tons</span>
                      <span className="block text-4xl font-display font-black leading-none mt-2">14.2K</span>
                    </div>
                    <div className="text-[11px] font-medium opacity-70 mt-3 border-t border-white/10 pt-2 shrink-0">
                      Blue Seaweed Credits
                    </div>
                  </div>

                  <div className="bg-[#ff5f00] text-white p-6 rounded-xl border border-black/10 flex flex-col justify-between h-40">
                    <div>
                      <span className="block text-[10px] uppercase font-black tracking-widest opacity-80">Validation Rate</span>
                      <span className="block text-4xl font-display font-black leading-none mt-2">100%</span>
                    </div>
                    <div className="text-[11px] font-medium opacity-70 mt-3 border-t border-white/10 pt-2 shrink-0">
                      Peer-Reviewed Quality Assurance
                    </div>
                  </div>
                </div>

                {/* Google Web Stories Discover Tray */}
                <div id="stories-discover-tray" className="bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-3xl p-6 sm:p-8 space-y-5 shadow-xs">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-neutral-200/60 dark:border-neutral-850 pb-4">
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2">
                        <span className="bg-[#ff5f00] text-white text-[9px] font-black tracking-widest uppercase px-1.5 py-0.5 rounded-sm flex items-center gap-0.5">
                          <Smartphone className="w-2.5 h-2.5" /> Google Discover
                        </span>
                        <span className="text-neutral-400 text-xs font-bold">•</span>
                        <span className="text-neutral-500 text-xs font-bold font-mono">AMP / SEO Optimized</span>
                      </div>
                      <h2 className="font-display font-black text-2xl text-neutral-900 dark:text-white tracking-tight flex items-center gap-2">
                        <Sparkles className="h-5 w-5 text-[#ff5f00] animate-pulse" />
                        Interactive Ecological Web Stories
                      </h2>
                      <p className="text-xs text-neutral-500 font-medium">Click to enter immersive visual slides optimized for organic search crawling.</p>
                    </div>
                  </div>

                  {loadingStories ? (
                    <div className="flex items-center justify-center p-12 text-[#ff5f00] font-mono text-sm gap-2">
                      <div className="w-4 h-4 rounded-full border-2 border-[#ff5f00] border-t-transparent animate-spin" />
                      Loading stories feed...
                    </div>
                  ) : storiesList.length === 0 ? (
                    <div className="text-center p-8 text-neutral-400 text-xs">
                      No web stories available. Create a story in the admin panel Web Stories workspace!
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
                      {storiesList.map((story) => (
                        <div
                          key={story.id}
                          id={`story-card-${story.id}`}
                          onClick={() => setSelectedStoryForReader(story)}
                          className="group relative aspect-[2/3] rounded-2xl overflow-hidden cursor-pointer shadow-sm border border-neutral-200/50 dark:border-neutral-800 hover:border-[#ff5f00] dark:hover:border-neutral-700 hover:shadow-lg transition-all duration-300 hover:scale-[1.03]"
                        >
                          <img
                            src={story.coverImage}
                            alt={story.title}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500 brightness-90 group-hover:brightness-[0.8]"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent flex flex-col justify-between p-3.5 z-10" />
                          
                          {/* Top publisher card node */}
                          <div className="relative z-20 flex items-center gap-1.5 bg-black/40 backdrop-blur-xs p-1 rounded-full w-fit">
                            <img
                              src={story.publisherLogo || "https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&w=40&h=40"}
                              alt={story.publisher}
                              referrerPolicy="no-referrer"
                              className="w-4 h-4 rounded-full object-cover border border-white/20"
                            />
                            <span className="text-[8px] font-bold text-white truncate max-w-[60px]">{story.publisher}</span>
                          </div>

                          {/* Bottom title card node */}
                          <div className="relative z-20 mt-auto text-white space-y-1">
                            <h3 className="font-display font-medium text-[11px] sm:text-xs leading-snug line-clamp-3 group-hover:text-[#ffd450] transition-colors">
                              {story.title}
                            </h3>
                            <div className="flex items-center justify-between text-[9px] text-neutral-300 border-t border-white/10 pt-1.5 mt-1">
                              <span className="font-mono">⚡ Tap to read</span>
                              <span className="flex items-center gap-0.5"><Eye className="w-2.5 h-2.5 text-[#ffd450]" /> {story.views || 0}</span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Grid Layout featured blog lists */}
                <div className="space-y-6">
                  <div className="flex items-center justify-between border-b border-neutral-200 pb-3">
                    <div className="space-y-0.5">
                      <h2 className="font-display font-black text-2xl text-neutral-900 tracking-tight flex items-center gap-2">
                        <BookOpen className="h-5 w-5 text-brand-orange" />
                        Featured Environmental Publications
                      </h2>
                      <p className="text-xs text-neutral-500 font-medium">Read verified ecological journals and insights collected live from wildlife corridors.</p>
                    </div>
                    <button 
                      onClick={() => setCurrentTab("blogs")}
                      className="text-xs font-bold text-brand-orange hover:text-brand-red flex items-center gap-1 cursor-pointer underline"
                    >
                      View All Articles →
                    </button>
                  </div>

                  {loadingPosts ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="h-72 bg-neutral-100 rounded-2xl animate-pulse" />
                      <div className="h-72 bg-neutral-100 rounded-2xl animate-pulse" />
                    </div>
                  ) : posts.length === 0 ? (
                    <p className="text-neutral-500 italic text-sm">No articles listed yet.</p>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      {posts.slice(0, 3).map(post => (
                        <div 
                          key={post.id} 
                          onClick={() => handleViewPost(post)}
                          className="bg-white rounded-xl border border-neutral-200 overflow-hidden shadow-xs hover:shadow-md transition-all cursor-pointer flex flex-col group"
                        >
                          <div className="h-44 w-full bg-neutral-900 overflow-hidden relative">
                            <img 
                              src={post.coverImage} 
                              alt={post.coverAlt || post.title} 
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-350"
                            />
                            <span className="absolute top-3 left-3 bg-white text-brand-orange font-bold text-[9px] uppercase tracking-wider py-1 px-2.5 rounded-full shadow-xs">
                              {post.category}
                            </span>
                          </div>
                          <div className="p-5 flex-1 flex flex-col justify-between">
                            <div className="space-y-2">
                              <span className="block text-[10px] text-neutral-400 font-semibold">{post.createdAt} • {post.readingTime}</span>
                              <h3 className="font-display font-black text-lg text-neutral-950 group-hover:text-[#ff5f00] transition-colors leading-snug">
                                {post.title}
                              </h3>
                              <p className="text-xs text-neutral-500 font-sans line-clamp-3">
                                {post.excerpt}
                              </p>
                            </div>
                            <div className="flex items-center justify-between pt-4 border-t border-neutral-100 mt-4 text-[11px] text-neutral-500">
                              <span className="flex items-center gap-1">
                                <AppUserIcon className="h-3.5 w-3.5" />
                                {post.author.name}
                              </span>
                              <span className="flex items-center gap-1 font-bold text-neutral-800">
                                {post.likes} <Heart className="h-3 w-3 text-red-500 fill-current" />
                              </span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Newsletter Box */}
                <div className="bg-[#ffd400]/25 rounded-3xl p-8 sm:p-12 border border-[#ffc300]/40 flex flex-col md:flex-row items-center justify-between gap-6">
                  <div className="space-y-2 md:max-w-xl text-center md:text-left">
                    <h3 className="font-display font-black text-2xl text-neutral-950">
                      Join the Biodiversity Alerts list
                    </h3>
                    <p className="text-neutral-600 text-sm leading-relaxed">
                      Receive monthly satellite corridor census releases, peer-reviewed conservation papers, and acoustic prowling survey timelines. We never track or index peer readers.
                    </p>
                  </div>
                  <div className="w-full md:w-auto shrink-0">
                    <div className="flex gap-2">
                      <input 
                        type="email" 
                        placeholder="your.email@ecological.edu" 
                        className="bg-white border border-neutral-300 rounded-lg py-2.5 px-4 focus:outline-hidden focus:border-brand-orange text-sm font-medium focus:ring-1 focus:ring-brand-orange max-w-sm w-full md:w-[260px]"
                      />
                      <button 
                        onClick={() => triggerToast("Successfully registered for Savannah Bio-Intelligence newsletters.")}
                        className="bg-black hover:bg-neutral-900 border border-black hover:border-neutral-900 text-white font-bold text-xs uppercase tracking-wider px-6 rounded-lg pointer py-3 select-none transition-all"
                      >
                        Subscribe
                      </button>
                    </div>
                  </div>
                </div>

                <DynamicNarrativeSection pageKey="home" />

              </div>
            )}

            {/* TAB: ABOUT VIEW */}
            {currentTab === "about" && (
              <div className="space-y-12 animate-fade-in">
                
                {/* Intro block */}
                <div className="max-w-3xl space-y-4">
                  <span className="font-display uppercase font-extrabold text-sm text-brand-orange tracking-widest pl-1 block">
                    SAVANNAH BIOSYSTEMS GROUP
                  </span>
                  <h1 className="font-display font-black text-3xl sm:text-4xl text-neutral-950 leading-tight">
                    Fusing botanical field sensor streams with rigorous sovereign analysis.
                  </h1>
                  <p className="text-neutral-600 text-base sm:text-lg leading-relaxed font-sans">
                    With research operations centered on the equatorial zones of East Africa and offshore oceanic biospheres, Savannah connects local communities with ecological capital structures. By decoupling project funding from state-dependency and shifting toward digital Blue Seaweed credits, we achieve a durable biological canopy.
                  </p>
                </div>

                {/* Values columns */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="bg-white rounded-xl border border-neutral-200 p-6 space-y-3">
                    <div className="bg-brand-orange/10 text-brand-orange h-10 w-10 rounded-lg flex items-center justify-center font-bold">
                      <Globe className="h-5 w-5" />
                    </div>
                    <h3 className="font-display font-black text-lg text-neutral-950">Sovereign Data Fencing</h3>
                    <p className="text-neutral-500 text-xs sm:text-sm leading-relaxed">
                      We secure local tracking arrays. We believe ecosystem statistics should remain regional rather than traded on consumer metrics servers.
                    </p>
                  </div>
                  <div className="bg-white rounded-xl border border-neutral-200 p-6 space-y-3">
                    <div className="bg-brand-orange/10 text-brand-orange h-10 w-10 rounded-lg flex items-center justify-center font-bold">
                      <Sparkles className="h-5 w-5" />
                    </div>
                    <h3 className="font-display font-black text-lg text-neutral-950">Offset Financial Trust</h3>
                    <p className="text-neutral-500 text-xs sm:text-sm leading-relaxed">
                      Our community programs are financed by seaweed cultivation and blue micro-credits, producing fair salaries for local rangers.
                    </p>
                  </div>
                  <div className="bg-white rounded-xl border border-neutral-200 p-6 space-y-3">
                    <div className="bg-brand-orange/10 text-brand-orange h-10 w-10 rounded-lg flex items-center justify-center font-bold">
                      <Award className="h-5 w-5" />
                    </div>
                    <h3 className="font-display font-black text-lg text-neutral-950">Absolute Transparency</h3>
                    <p className="text-neutral-500 text-xs sm:text-sm leading-relaxed">
                      All research metrics, wildlife reports, census data, and metadata are peer-reviewed on our servers before publication.
                    </p>
                  </div>
                </div>

                {/* Bio Board block */}
                <div className="bg-white rounded-2xl border border-neutral-200 p-8 space-y-6">
                  <h3 className="font-display font-black text-xl text-neutral-900 border-b border-neutral-100 pb-3">
                    Savannah Scientific Research Board
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                    <div className="flex items-center gap-3">
                      <img src="https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=150&h=150&q=80" alt="Dr. Flora Fauna" className="h-12 w-12 rounded-full object-cover shadow-inner" />
                      <div>
                        <span className="block font-semibold text-neutral-900 text-sm">Flora Fauna</span>
                        <span className="block text-xs text-neutral-400">Chief Wildlife Biologist</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <img src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&h=150&q=80" alt="Dr. David Atten" className="h-12 w-12 rounded-full object-cover shadow-inner" />
                      <div>
                        <span className="block font-semibold text-neutral-900 text-sm">David Atten</span>
                        <span className="block text-xs text-neutral-400">Primary Canopy Ecologist</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <img src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&h=150&q=80" alt="Dr. Marcus Aurel" className="h-12 w-12 rounded-full object-cover shadow-inner" />
                      <div>
                        <span className="block font-semibold text-neutral-900 text-sm">Marcus Aurel</span>
                        <span className="block text-xs text-neutral-400">Principal Oceanographer</span>
                      </div>
                    </div>
                  </div>
                </div>

                <DynamicNarrativeSection pageKey="about" />

              </div>
            )}

            {/* TAB: PROJECTS VIEW */}
            {currentTab === "projects" && (
              <div className="space-y-12 animate-fade-in">
                
                <div className="max-w-xl space-y-2">
                  <h1 className="font-display font-black text-3xl text-neutral-950 tracking-tight">
                    Active Regional Biodiversity Projects
                  </h1>
                  <p className="text-neutral-500 text-sm">
                    Review spatial coordinates of regional ecosystem restoration programs where our sensor nets and monitoring tools operate.
                  </p>
                </div>

                {loadingExtras ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="h-44 bg-neutral-100 rounded-xl animate-pulse" />
                    <div className="h-44 bg-neutral-100 rounded-xl animate-pulse" />
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {projects.map(prj => (
                      <div 
                        key={prj.id}
                        className="bg-white rounded-xl border border-neutral-200 overflow-hidden shadow-xs hover:border-neutral-350 transition-all flex flex-col justify-between"
                      >
                        <div className="h-40 w-full bg-neutral-900 overflow-hidden">
                          <img 
                            src={prj.image} 
                            alt={prj.imageAlt || prj.title}
                            className="w-full h-full object-cover" 
                          />
                        </div>
                        <div className="p-5 space-y-3 flex-1 flex flex-col justify-between">
                          <div className="space-y-1.5">
                            <span className="inline-block bg-brand-yellow/30 text-brand-orange text-[9px] font-bold uppercase tracking-wider py-0.5 px-2.5 rounded-full">
                              {prj.category}
                            </span>
                            <h3 className="font-display font-black text-lg text-neutral-900 leading-snug">
                              {prj.title}
                            </h3>
                            <div 
                              className="text-xs text-neutral-500 leading-relaxed font-sans space-y-1 text-left prose dark:prose-invert prose-xs"
                              dangerouslySetInnerHTML={{ __html: prj.description }}
                            />
                          </div>
                          
                          <div className="pt-3 border-t border-neutral-100 mt-2 flex items-center justify-between text-[11px] text-[#ff5f00] font-bold">
                            <span>Status: Verified Active</span>
                            <button 
                              onClick={() => {
                                triggerToast(`Opening tracking telemetry index for ${prj.title}...`);
                              }}
                              className="inline-flex items-center gap-0.5"
                            >
                              Details <ExternalLink className="h-3 w-3" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                <DynamicNarrativeSection pageKey="projects" />

              </div>
            )}

            {/* TAB: SERVICES VIEW */}
            {currentTab === "services" && (
              <div className="space-y-12 animate-fade-in">
                
                <div className="max-w-xl space-y-2">
                  <h1 className="font-display font-black text-3xl text-neutral-900 tracking-tight">
                    Professional Ecological & Sensor Advisory Services
                  </h1>
                  <p className="text-neutral-500 text-sm">
                    We offer sovereign hardware deployment, blue seaweed finance consulting, and spatial audits to institutional preservation boards.
                  </p>
                </div>

                {loadingExtras ? (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="h-36 bg-neutral-100 rounded-xl animate-pulse" />
                    <div className="h-36 bg-neutral-100 rounded-xl animate-pulse" />
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {services.map(svc => (
                      <div 
                        key={svc.id}
                        className="bg-white rounded-xl border border-neutral-200 p-6 space-y-4 shadow-xs"
                      >
                        <div className="bg-brand-yellow/30 text-brand-orange h-10 w-10 rounded-lg flex items-center justify-center">
                          <Compass className="h-5 w-5" />
                        </div>
                        <div className="space-y-1.5">
                          <h3 className="font-display font-black text-lg text-neutral-950">
                            {svc.title}
                          </h3>
                          <p className="text-xs text-neutral-600 leading-relaxed font-sans">
                            {svc.description}
                          </p>
                        </div>
                        <div className="pt-2">
                          <button 
                            onClick={() => {
                              setContactForm(prev => ({ 
                                ...prev, 
                                subject: `Inquiry: ${svc.title}` 
                              }));
                              setCurrentTab("contact");
                            }}
                            className="text-xs text-brand-orange font-bold hover:underline"
                          >
                            Retain Advisory Services →
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                <DynamicNarrativeSection pageKey="services" />

              </div>
            )}

            {/* TAB: BLOGS DIRECTORY VIEW */}
            {currentTab === "blogs" && (
              <div className="space-y-8 animate-fade-in">
                
                {/* Search & Header */}
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-neutral-200 pb-5">
                  <div className="space-y-1">
                    <h1 className="font-display font-black text-3xl text-neutral-950 tracking-tight">
                      Savannah Research Publications
                    </h1>
                    <p className="text-xs text-neutral-500 font-medium">
                      Select or filter species logs, business carbon credit papers, spatial sensor indexes, or educational meadow datasets.
                    </p>
                  </div>

                  {/* Elegant Search Input */}
                  <div className="relative w-full md:w-[320px]">
                    <Search className="absolute left-3.5 top-3 h-4.5 w-4.5 text-neutral-400" />
                    <input 
                      type="text" 
                      placeholder="Search publications..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full bg-white border border-neutral-300 rounded-lg py-2.5 pl-10 pr-4 focus:outline-hidden focus:border-brand-orange text-sm font-medium"
                    />
                    {searchQuery && (
                      <button 
                        onClick={() => setSearchQuery("")}
                        className="absolute right-3.5 top-3.5 text-neutral-400 hover:text-neutral-900"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Categories filtering tabs */}
                <div className="flex flex-wrap gap-2 select-none">
                  <button
                    onClick={() => setSelectedCategory("ALL")}
                    className={`text-xs font-bold uppercase tracking-wider px-4 py-2 rounded-lg cursor-pointer transition-all ${
                      selectedCategory === "ALL" 
                        ? "bg-neutral-950 text-white shadow-md shadow-neutral-950/15" 
                        : "bg-white text-neutral-500 hover:text-[#ff5f00] hover:bg-neutral-50/50 border border-neutral-200"
                    }`}
                  >
                    ALL
                  </button>
                  {categories.map(c => {
                    const key = c.slug.toUpperCase();
                    const isActive = selectedCategory === key || selectedCategory === c.name.toUpperCase();
                    return (
                      <button
                        key={c.id}
                        onClick={() => {
                          const customLink = c.url || `/blogs?category=${c.slug}`;
                          if (customLink && !customLink.startsWith("/blogs") && !customLink.startsWith("/")) {
                            // Open external links in a new window/tab safely
                            window.open(customLink, "_blank", "noopener,noreferrer");
                          } else {
                            // Filter posts locally
                            setSelectedCategory(key);
                          }
                        }}
                        className={`text-xs font-bold uppercase tracking-wider px-4 py-2 rounded-lg cursor-pointer transition-all inline-flex items-center gap-1 border ${
                          isActive 
                            ? "bg-neutral-950 text-white border-neutral-950 shadow-md shadow-neutral-950/15" 
                            : "bg-white text-neutral-500 hover:text-[#ff5f00] hover:bg-neutral-50/50 border-neutral-200"
                        }`}
                        title={c.url ? `Go to: ${c.url}` : `Filter by ${c.name}`}
                      >
                        {c.name}
                        {c.url && !c.url.startsWith("/blogs") && !c.url.startsWith("/") && (
                          <span className="text-[9px] opacity-60">↗</span>
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Listings Grid */}
                {loadingPosts ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    <div className="h-72 bg-neutral-100 rounded-xl animate-pulse" />
                    <div className="h-72 bg-neutral-100 rounded-xl animate-pulse" />
                  </div>
                ) : filteredPosts.length === 0 ? (
                  <div className="text-center py-16 border border-dashed border-neutral-200 rounded-2xl bg-neutral-50">
                    <AlertCircle className="h-10 w-10 text-neutral-300 mx-auto mb-2" />
                    <p className="text-sm font-semibold text-neutral-500">No ecological publications match your query.</p>
                    <p className="text-xs text-neutral-400 mt-1">Try resetting search criteria or selecting a different category tab.</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredPosts.map(post => (
                      <div 
                        key={post.id} 
                        onClick={() => handleViewPost(post)}
                        className="bg-white rounded-xl border border-neutral-200 overflow-hidden shadow-xs hover:border-neutral-350 transition-all cursor-pointer flex flex-col justify-between group"
                      >
                        <div>
                          <div className="h-48 w-full bg-neutral-900 overflow-hidden relative">
                            <img 
                              src={post.coverImage} 
                              alt={post.coverAlt || post.title} 
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-350"
                            />
                            <span 
                              onClick={(e) => {
                                e.stopPropagation();
                                const catObj = categories.find(c => c.name.toLowerCase() === post.category.toLowerCase());
                                if (catObj && catObj.url && !catObj.url.startsWith("/blogs") && !catObj.url.startsWith("/")) {
                                  window.open(catObj.url, "_blank", "noopener,noreferrer");
                                } else {
                                  setSelectedCategory((catObj?.slug || post.category).toUpperCase());
                                  setSearchQuery("");
                                  setSelectedPost(null);
                                  setCurrentTab("blogs");
                                }
                              }}
                              className="absolute top-3 left-3 bg-white hover:bg-brand-orange text-brand-orange hover:text-white font-bold text-[9px] uppercase tracking-wider py-1 px-3 rounded-full shadow-xs transition-all cursor-pointer z-10"
                            >
                              {post.category}
                            </span>
                          </div>
                          
                          <div className="p-5 space-y-2">
                            <span className="block text-[10px] text-neutral-400 font-bold uppercase tracking-wider">{post.createdAt} • {post.readingTime}</span>
                            <h3 className="font-display font-black text-lg text-neutral-950 group-hover:text-brand-orange transition-colors leading-snug">
                              {post.title}
                            </h3>
                            <p className="text-xs text-neutral-500 leading-relaxed font-sans line-clamp-3">
                              {post.excerpt}
                            </p>
                          </div>
                        </div>

                        <div className="p-5 pt-0">
                          <div className="pt-3 border-t border-neutral-100 flex items-center justify-between text-xs text-neutral-400">
                            <span 
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedCategory("ALL");
                                setSearchQuery(post.author.name);
                                setSelectedPost(null);
                                setCurrentTab("blogs");
                              }}
                              className="flex items-center gap-1.5 font-semibold text-neutral-500 hover:text-brand-orange transition-colors cursor-pointer z-10"
                            >
                              <img src={post.author.avatar} className="h-5 w-5 rounded-full object-cover shadow-inner" />
                              <span className="hover:underline">{post.author.name}</span>
                            </span>
                            <span className="flex items-center gap-1 font-bold text-neutral-800">
                              {post.likes} <Heart className="h-3 w-3 text-red-500 fill-current" />
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                <DynamicNarrativeSection pageKey="blogs" />

              </div>
            )}

            {/* TAB: CONTACT VIEW */}
            {currentTab === "contact" && (
              <div className="w-full md:max-w-[90%] mx-auto space-y-8 animate-fade-in">
                
                <div className="text-center space-y-2">
                  <h1 className="font-display font-black text-3xl text-neutral-900 dark:text-white tracking-tight">
                    Secure Advisory Inquiry Form
                  </h1>
                  <p className="text-neutral-500 dark:text-neutral-400 text-xs sm:text-sm">
                    Inquiries are stored directly in our local encrypted data server files for reviewing by global ecosystem managers.
                  </p>
                </div>

                {contactSuccess && (
                  <div className="bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-900/60 text-emerald-800 dark:text-emerald-400 p-5 rounded-xl text-xs font-semibold leading-relaxed flex gap-2.5">
                    <Check className="h-5 w-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    <div>
                      <p className="font-bold">Success!</p>
                      <p className="mt-0.5">{contactSuccess}</p>
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                  {/* Left Column: Local Offices / Advisory Quick Info */}
                  <div className="lg:col-span-5 space-y-6">
                    <div className="bg-[#fcfcf9] dark:bg-[#1a1b18] rounded-2xl border border-neutral-200 dark:border-neutral-800/85 p-6 space-y-5">
                      <h3 className="text-xs font-black uppercase tracking-widest text-[#ff5f00] border-b border-neutral-100 dark:border-neutral-800/80 pb-2">
                        Advisory Framework Info
                      </h3>
                      <p className="text-neutral-500 dark:text-neutral-400 text-xs leading-relaxed">
                        Savannah Bio-Intelligence coordinates private-public ecological partnerships, offset auditing, and high-density telemetry streaming arrays. Use this secure form to establish coordinate surveillance mapping requests.
                      </p>

                      <div className="space-y-4 pt-2">
                        <div className="flex items-start gap-3">
                          <div className="h-7 w-7 rounded-lg bg-[#ff5f00]/10 flex items-center justify-center text-[#ff5f00] shrink-0 font-bold text-xs select-none">
                            📍
                          </div>
                          <div>
                            <h4 className="text-[11px] font-bold uppercase tracking-wider text-neutral-700 dark:text-neutral-300">Station Coordinates</h4>
                            <p className="text-neutral-500 dark:text-neutral-400 text-[11px] font-mono leading-tight mt-0.5">1°17'24&quot;S, 36°49'12&quot;E / Nairobi Base Station</p>
                          </div>
                        </div>

                        <div className="flex items-start gap-3">
                          <div className="h-7 w-7 rounded-lg bg-[#ff5f00]/10 flex items-center justify-center text-[#ff5f00] shrink-0 font-bold text-xs select-none">
                            🔒
                          </div>
                          <div>
                            <h4 className="text-[11px] font-bold uppercase tracking-wider text-neutral-700 dark:text-neutral-300">Encryption Level</h4>
                            <p className="text-neutral-500 dark:text-neutral-400 text-[11px] font-mono leading-tight mt-0.5">SHA-256 Symmetric Secure Packet Handshake</p>
                          </div>
                        </div>

                        <div className="flex items-start gap-3">
                          <div className="h-7 w-7 rounded-lg bg-[#ff5f00]/10 flex items-center justify-center text-[#ff5f00] shrink-0 font-bold text-xs select-none">
                            ⚡
                          </div>
                          <div>
                            <h4 className="text-[11px] font-bold uppercase tracking-wider text-neutral-700 dark:text-neutral-300">Review SLA</h4>
                            <p className="text-neutral-500 dark:text-neutral-400 text-[11px] leading-tight mt-0.5">Within 24 real-time scientific solar hours</p>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="bg-[#fcfcf9] dark:bg-[#1a1b18] rounded-2xl border border-neutral-200 dark:border-neutral-800/85 p-6">
                      <h3 className="text-xs font-black uppercase tracking-widest text-[#ff5f00] border-b border-neutral-100 dark:border-neutral-800/80 pb-2 mb-3">
                        Scientific Advisory Board
                      </h3>
                      <div className="space-y-3.5">
                        <div className="flex items-center gap-3">
                          <span className="h-2 w-2 rounded-full bg-[#ff5f00] animate-pulse"></span>
                          <span className="text-xs font-bold text-neutral-700 dark:text-neutral-300">Dr. Helen Vance</span>
                          <span className="text-[9px] font-mono bg-neutral-150 dark:bg-neutral-800 text-neutral-500 dark:text-neutral-400 px-1.5 py-0.5 rounded">Bioacoustic Lead</span>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="h-2 w-2 rounded-full bg-[#ff5f00] animate-pulse"></span>
                          <span className="text-xs font-bold text-neutral-700 dark:text-neutral-300">Prof. Salim Awori</span>
                          <span className="text-[9px] font-mono bg-neutral-150 dark:bg-neutral-800 text-neutral-500 dark:text-neutral-400 px-1.5 py-0.5 rounded">Telemetry Systems</span>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="h-2 w-2 rounded-full bg-[#ff5f00] animate-pulse"></span>
                          <span className="text-xs font-bold text-neutral-700 dark:text-neutral-300">Amani Kiprop</span>
                          <span className="text-[9px] font-mono bg-neutral-150 dark:bg-neutral-800 text-neutral-500 dark:text-neutral-400 px-1.5 py-0.5 rounded">Ecosystem Offset Auditor</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Right Column: Complete Form */}
                  <div className="lg:col-span-7">
                    <form onSubmit={handleContactSubmit} className="bg-white dark:bg-[#1a1b18] rounded-2xl border border-neutral-200 dark:border-neutral-800/80 p-6 sm:p-8 space-y-5 shadow-xs">
                      <div>
                        <label className="block text-xs font-bold text-neutral-600 dark:text-neutral-400 uppercase tracking-wider mb-1">Your Full Name *</label>
                        <input 
                          type="text" 
                          required
                          placeholder="e.g. Dr. Jane Doe"
                          value={contactForm.name}
                          onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                          className="w-full bg-[#fdfdfb] dark:bg-[#232521] border border-neutral-300 dark:border-neutral-700/80 rounded-lg py-2.5 px-3 focus:outline-hidden focus:border-brand-orange text-sm font-medium text-neutral-800 dark:text-neutral-100 placeholder-neutral-400 dark:placeholder-neutral-500"
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-bold text-neutral-600 dark:text-neutral-400 uppercase tracking-wider mb-1">Your Email *</label>
                          <input 
                            type="email" 
                            required
                            placeholder="jane.doe@ecological.edu"
                            value={contactForm.email}
                            onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                            className="w-full bg-[#fdfdfb] dark:bg-[#232521] border border-neutral-300 dark:border-neutral-700/80 rounded-lg py-2.5 px-3 focus:outline-hidden focus:border-brand-orange text-sm font-medium text-neutral-800 dark:text-neutral-100 placeholder-neutral-400 dark:placeholder-neutral-500"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-neutral-600 dark:text-neutral-400 uppercase tracking-wide mb-1">Subject Element</label>
                          <input 
                            type="text" 
                            placeholder="Corporate advisory offset"
                            value={contactForm.subject}
                            onChange={(e) => setContactForm({ ...contactForm, subject: e.target.value })}
                            className="w-full bg-[#fdfdfb] dark:bg-[#232521] border border-neutral-300 dark:border-neutral-700/80 rounded-lg py-2.5 px-3 focus:outline-hidden focus:border-brand-orange text-sm font-medium text-neutral-800 dark:text-neutral-100 placeholder-neutral-400 dark:placeholder-neutral-500"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-neutral-600 dark:text-neutral-400 uppercase tracking-wider mb-1">Detailed Message / Area Coordinates *</label>
                        <textarea 
                          rows={6}
                          required
                          placeholder="Enter the parameters of your dynamic offset inquiry or sensory grid location details..."
                          value={contactForm.message}
                          onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                          className="w-full bg-[#fdfdfb] dark:bg-[#232521] border border-neutral-300 dark:border-neutral-700/80 rounded-lg py-2.5 px-3 focus:outline-hidden focus:border-brand-orange text-sm font-medium text-neutral-800 dark:text-neutral-100 placeholder-neutral-400 dark:placeholder-neutral-500"
                        />
                      </div>

                      <div>
                        <button
                          type="submit"
                          disabled={contactLoading}
                          className="w-full bg-[#ff5f00] hover:bg-[#ff8c00] border border-[#ff5f00] hover:border-[#ff8c00] text-white font-bold text-xs uppercase tracking-wider py-3 px-6 rounded-lg select-none transition-all duration-200 transform active:scale-[0.99] disabled:opacity-50 flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
                        >
                          {contactLoading ? "Encrypting packet..." : "Transmit Inquiry Securely"}
                        </button>
                      </div>
                    </form>
                  </div>
                </div>

                <div className="border-t border-neutral-100 dark:border-neutral-800/60 pt-6">
                  <DynamicNarrativeSection pageKey="contact" />
                </div>

              </div>
            )}

            {/* TAB: DASHBOARD & PERFORMANCE (ROLE ACCESSIBLE) */}
            {currentTab === "dashboard" && activeUser && (
              <div className="space-y-8 animate-fade-in">
                
                {/* Header widget */}
                <div className="bg-neutral-900 text-white p-6 sm:p-8 rounded-2xl flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border border-neutral-800 shadow-sm">
                  <div className="space-y-1">
                    <span className="text-[10px] bg-brand-orange font-black uppercase py-0.5 px-2 rounded tracking-widest text-center inline-block">
                      Secure Console ({activeUser.role.toUpperCase()})
                    </span>
                    <h1 className="font-display font-black text-2xl tracking-tight">
                      Ecological Media Control Center
                    </h1>
                    <p className="text-xs text-neutral-400">
                      Welcome back, {activeUser.username}! Manage your publications, track daily performance metrics, and moderate community discussion.
                    </p>
                  </div>
                  
                  <div className="flex gap-2">
                    {adminTab === "projects" && activeUser?.role === "admin" ? (
                      <button
                        onClick={handleOpenCreateProjectModal}
                        className="bg-[#ff5f00] hover:bg-[#ff8c00] font-bold text-white text-xs uppercase tracking-wider px-4 py-2.5 rounded-lg flex items-center gap-1 cursor-pointer transition-colors"
                      >
                        <Plus className="h-4 w-4" />
                        Create New Project
                      </button>
                    ) : (
                      <button
                        onClick={handleOpenCreateModal}
                        className="bg-brand-yellow font-bold text-neutral-900 hover:bg-brand-gold text-xs uppercase tracking-wider px-4 py-2.5 rounded-lg flex items-center gap-1 cursor-pointer transition-colors"
                      >
                        <Plus className="h-4 w-4" />
                        Create New Article
                      </button>
                    )}
                  </div>
                </div>

                {/* Dashboard Category Switcher */}
                <div className="flex border-b border-neutral-200 gap-1.5 overflow-x-auto pb-px">
                  <button
                    onClick={() => setAdminTab("analytics")}
                    className={`pb-3 text-sm font-bold uppercase tracking-wider border-b-2 px-3 shrink-0 ${
                      adminTab === "analytics" 
                        ? "border-[#ff5f00] text-neutral-950" 
                        : "border-transparent text-neutral-400 hover:text-neutral-700"
                    }`}
                  >
                    Analytics & Performance
                  </button>
                  
                  <button
                    onClick={() => setAdminTab("posts")}
                    className={`pb-3 text-sm font-bold uppercase tracking-wider border-b-2 px-3 shrink-0 ${
                      adminTab === "posts" 
                        ? "border-[#ff5f00] text-neutral-950" 
                        : "border-transparent text-neutral-400 hover:text-neutral-700"
                    }`}
                  >
                    Manage Articles ({posts.length})
                  </button>

                  {activeUser.role === "admin" && (
                    <>
                      <button
                        onClick={() => setAdminTab("comments")}
                        className={`pb-3 text-sm font-bold uppercase tracking-wider border-b-2 px-3 shrink-0 ${
                          adminTab === "comments" 
                            ? "border-[#ff5f00] text-neutral-950" 
                            : "border-transparent text-neutral-400 hover:text-neutral-700"
                        }`}
                      >
                        Discussion Moderation ({allComments.length})
                      </button>

                      <button
                        onClick={() => setAdminTab("enquiries")}
                        className={`pb-3 text-sm font-bold uppercase tracking-wider border-b-2 px-3 shrink-0 ${
                          adminTab === "enquiries" 
                            ? "border-[#ff5f00] text-neutral-950" 
                            : "border-transparent text-neutral-400 hover:text-neutral-700"
                        }`}
                      >
                        Contact Enquiries ({adminMessages.length})
                      </button>

                      <button
                        onClick={() => setAdminTab("projects")}
                        className={`pb-3 text-sm font-bold uppercase tracking-wider border-b-2 px-3 shrink-0 ${
                          adminTab === "projects" 
                            ? "border-[#ff5f00] text-neutral-950" 
                            : "border-transparent text-neutral-400 hover:text-neutral-700"
                        }`}
                      >
                        Projects Register ({projects.length})
                      </button>

                      <button
                        onClick={() => setAdminTab("categories")}
                        className={`pb-3 text-sm font-bold uppercase tracking-wider border-b-2 px-3 shrink-0 ${
                          adminTab === "categories" 
                            ? "border-[#ff5f00] text-neutral-950" 
                            : "border-transparent text-neutral-400 hover:text-neutral-700"
                        }`}
                      >
                        Categories ({categories.length})
                      </button>

                      <button
                        onClick={() => setAdminTab("seo-audit")}
                        className={`pb-3 text-sm font-bold uppercase tracking-wider border-b-2 px-3 shrink-0 ${
                          adminTab === "seo-audit" 
                            ? "border-[#ff5f00] text-neutral-950" 
                            : "border-transparent text-neutral-400 hover:text-neutral-700"
                        }`}
                      >
                        SEO Audits & Checklist
                      </button>
                    </>
                  )}

                  {(activeUser.role === "admin" || activeUser.role === "author") && (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          setAdminTab("media");
                          fetchMedia();
                        }}
                        className={`pb-3 text-sm font-bold uppercase tracking-wider border-b-2 px-3 shrink-0 ${
                          adminTab === "media" 
                            ? "border-[#ff5f00] text-neutral-950" 
                            : "border-transparent text-neutral-400 hover:text-neutral-700"
                        }`}
                      >
                        Media Library 📁 ({mediaList.length})
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setAdminTab("stories-discover");
                          fetchStories();
                        }}
                        className={`pb-3 text-sm font-bold uppercase tracking-wider border-b-2 px-3 shrink-0 ${
                          adminTab === "stories-discover" 
                            ? "border-[#ff5f00] text-neutral-950" 
                            : "border-transparent text-neutral-400 hover:text-neutral-700"
                        }`}
                      >
                        Web Stories & Discover ⚡ ({storiesList.length})
                      </button>
                    </>
                  )}
                </div>

                {/* SUB TAB: ANALYTICS PERFORMANCE */}
                {adminTab === "analytics" && (
                  <div className="space-y-6">
                    {analytics ? (
                      <div>
                        {/* Summary metrics header */}
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-6">
                          <div className="bg-white p-5 rounded-xl border border-neutral-200">
                            <div className="flex items-center justify-between text-neutral-500 text-xs uppercase font-extrabold tracking-wider">
                              <span>Total Publication Views</span>
                              <Eye className="h-4 w-4 text-brand-orange" />
                            </div>
                            <span className="block text-3xl font-display font-black text-neutral-950 mt-1">
                              {analytics.totalViews.toLocaleString()}
                            </span>
                            <span className="text-[10px] text-green-600 block mt-1">
                              ⚡ Peak live sensor sync active
                            </span>
                          </div>

                          <div className="bg-white p-5 rounded-xl border border-neutral-200">
                            <div className="flex items-center justify-between text-neutral-500 text-xs uppercase font-extrabold tracking-wider">
                              <span>Verified Peer Likes</span>
                              <Heart className="h-4 w-4 text-brand-orange" />
                            </div>
                            <span className="block text-3xl font-display font-black text-neutral-950 mt-1">
                              {analytics.totalLikes.toLocaleString()}
                            </span>
                            <span className="text-[10px] text-neutral-400 block mt-1">
                              Mean approval quotient: 14%
                            </span>
                          </div>

                          <div className="bg-white p-5 rounded-xl border border-neutral-200">
                            <div className="flex items-center justify-between text-neutral-500 text-xs uppercase font-extrabold tracking-wider">
                              <span>Authored Articles</span>
                              <FileText className="h-4 w-4 text-brand-orange" />
                            </div>
                            <span className="block text-3xl font-display font-black text-neutral-950 mt-1">
                              {analytics.totalPosts}
                            </span>
                            <span className="text-[10px] text-brand-red font-semibold block mt-1">
                              {posts.filter(p=>!p.published).length} unpublished drafts saved
                            </span>
                          </div>
                        </div>

                        {/* Interactive dynamic SVG chart section */}
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                          <div className="bg-white p-6 rounded-xl border border-neutral-200 space-y-4">
                            <div>
                              <h3 className="text-sm font-bold uppercase tracking-wider text-neutral-500 flex items-center gap-1">
                                <TrendingUp className="h-4 w-4 text-brand-orange" />
                                Views Progression Over Last 7 Days
                              </h3>
                              <p className="text-xs text-neutral-400">Total publication engagement monitored live across spatial server.</p>
                            </div>

                            {/* Crisp custom responsive SVG plotting */}
                            <div className="h-56 w-full pt-2">
                              <svg className="w-full h-full" viewBox="0 0 500 200" preserveAspectRatio="none">
                                <defs>
                                  <linearGradient id="viewsGrad" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="0%" stopColor="#ffd400" stopOpacity="0.4" />
                                    <stop offset="100%" stopColor="#ffd400" stopOpacity="0.0" />
                                  </linearGradient>
                                </defs>
                                {/* Grid lines */}
                                <line x1="50" y1="20" x2="480" y2="20" stroke="#f0f0ed" strokeWidth="1" strokeDasharray="3,3" />
                                <line x1="50" y1="75" x2="480" y2="75" stroke="#f0f0ed" strokeWidth="1" strokeDasharray="3,3" />
                                <line x1="50" y1="130" x2="480" y2="130" stroke="#f0f0ed" strokeWidth="1" strokeDasharray="3,3" />
                                <line x1="50" y1="170" x2="480" y2="170" stroke="#f0f0ed" strokeWidth="1" />

                                {/* Filled path */}
                                <path 
                                  d={`M 50,170 
                                     L 50,${170 - (analytics.viewsByDay[0]?.views / analytics.totalViews) * 250} 
                                     L 120,${170 - (analytics.viewsByDay[1]?.views / analytics.totalViews) * 250} 
                                     L 190,${170 - (analytics.viewsByDay[2]?.views / analytics.totalViews) * 250} 
                                     L 260,${170 - (analytics.viewsByDay[3]?.views / analytics.totalViews) * 250} 
                                     L 330,${170 - (analytics.viewsByDay[4]?.views / analytics.totalViews) * 250} 
                                     L 400,${170 - (analytics.viewsByDay[5]?.views / analytics.totalViews) * 250} 
                                     L 480,${170 - (analytics.viewsByDay[6]?.views / analytics.totalViews) * 250} 
                                     L 480,170 Z`}
                                  fill="url(#viewsGrad)"
                                />

                                {/* Main Plot Polyline */}
                                <polyline
                                  fill="none"
                                  stroke="#ff5f00"
                                  strokeWidth="3.5"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  points={`50,${170 - (analytics.viewsByDay[0]?.views / analytics.totalViews) * 250}
                                           120,${170 - (analytics.viewsByDay[1]?.views / analytics.totalViews) * 250}
                                           190,${170 - (analytics.viewsByDay[2]?.views / analytics.totalViews) * 250}
                                           260,${170 - (analytics.viewsByDay[3]?.views / analytics.totalViews) * 250}
                                           330,${170 - (analytics.viewsByDay[4]?.views / analytics.totalViews) * 250}
                                           400,${170 - (analytics.viewsByDay[5]?.views / analytics.totalViews) * 250}
                                           480,${170 - (analytics.viewsByDay[6]?.views / analytics.totalViews) * 250}`}
                                />

                                {/* Nodes dots and day tags */}
                                <circle cx="50" cy={170 - (analytics.viewsByDay[0]?.views / analytics.totalViews) * 250} r="4.5" fill="#1e2019" stroke="#ff5f00" strokeWidth="2" />
                                <circle cx="120" cy={170 - (analytics.viewsByDay[1]?.views / analytics.totalViews) * 250} r="4.5" fill="#1e2019" stroke="#ff5f00" strokeWidth="2" />
                                <circle cx="190" cy={170 - (analytics.viewsByDay[2]?.views / analytics.totalViews) * 250} r="4.5" fill="#1e2019" stroke="#ff5f00" strokeWidth="2" />
                                <circle cx="260" cy={170 - (analytics.viewsByDay[3]?.views / analytics.totalViews) * 250} r="4.5" fill="#1e2019" stroke="#ff5f00" strokeWidth="2" />
                                <circle cx="330" cy={170 - (analytics.viewsByDay[4]?.views / analytics.totalViews) * 250} r="4.5" fill="#1e2019" stroke="#ff5f00" strokeWidth="2" />
                                <circle cx="400" cy={170 - (analytics.viewsByDay[5]?.views / analytics.totalViews) * 250} r="4.5" fill="#1e2019" stroke="#ff5f00" strokeWidth="2" />
                                <circle cx="480" cy={170 - (analytics.viewsByDay[6]?.views / analytics.totalViews) * 250} r="4.5" fill="#1e2019" stroke="#ff5f00" strokeWidth="2" />
                                
                                {/* Labels */}
                                <text x="50" y="192" fill="#888880" fontSize="9" fontWeight="bold" textAnchor="middle">{analytics.viewsByDay[0]?.date}</text>
                                <text x="120" y="192" fill="#888880" fontSize="9" fontWeight="bold" textAnchor="middle">{analytics.viewsByDay[1]?.date}</text>
                                <text x="190" y="192" fill="#888880" fontSize="9" fontWeight="bold" textAnchor="middle">{analytics.viewsByDay[2]?.date}</text>
                                <text x="260" y="192" fill="#888880" fontSize="9" fontWeight="bold" textAnchor="middle">{analytics.viewsByDay[3]?.date}</text>
                                <text x="330" y="192" fill="#888880" fontSize="9" fontWeight="bold" textAnchor="middle">{analytics.viewsByDay[4]?.date}</text>
                                <text x="400" y="192" fill="#888880" fontSize="9" fontWeight="bold" textAnchor="middle">{analytics.viewsByDay[5]?.date}</text>
                                <text x="480" y="192" fill="#888880" fontSize="9" fontWeight="bold" textAnchor="middle">{analytics.viewsByDay[6]?.date}</text>
                              </svg>
                            </div>
                          </div>

                          {/* Categories split statistics */}
                          <div className="bg-white p-6 rounded-xl border border-neutral-200 space-y-4">
                            <div>
                              <h3 className="text-sm font-bold uppercase tracking-wider text-neutral-500 flex items-center gap-1">
                                <Layers className="h-4 w-4" />
                                View Volume Engagement By Category
                              </h3>
                              <p className="text-xs text-neutral-400">Categories total views aggregation split dynamically.</p>
                            </div>

                            <div className="space-y-4 pt-2">
                              {analytics.popularCategories.length === 0 ? (
                                <p className="text-neutral-500 text-xs italic">No category history.</p>
                              ) : (
                                analytics.popularCategories.map(cat => {
                                  const totalPopular = analytics.popularCategories.reduce((sum, c) => sum + c.count, 0) || 1;
                                  const percent = Math.min(100, Math.ceil((cat.count / totalPopular) * 100));
                                  return (
                                    <div key={cat.name} className="space-y-1">
                                      <div className="flex justify-between text-xs font-semibold text-neutral-800">
                                        <span>{cat.name}</span>
                                        <span className="text-[#ff5f00]">{cat.count.toLocaleString()} views ({percent}%)</span>
                                      </div>
                                      <div className="w-full bg-neutral-100 rounded-full h-2">
                                        <div 
                                          className="bg-brand-orange h-2 rounded-full transition-all duration-500" 
                                          style={{ width: `${percent}%` }}
                                        />
                                      </div>
                                    </div>
                                  );
                                })
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Top Performance list */}
                        <div className="bg-white p-6 rounded-xl border border-neutral-200 mt-6 space-y-4">
                          <h3 className="text-sm font-bold uppercase tracking-wider text-neutral-500">
                            Research Publications Impact Performance Table
                          </h3>
                          <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse text-xs">
                              <thead>
                                <tr className="border-b border-neutral-200 text-neutral-400 font-bold uppercase tracking-wide">
                                  <th className="pb-3 text-left">Publication Target Title</th>
                                  <th className="pb-3 text-center">Reading length</th>
                                  <th className="pb-3 text-center">Views count</th>
                                  <th className="pb-3 text-center">Likes</th>
                                  <th className="pb-3 text-right">Performance Weight</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-neutral-100">
                                {analytics.postsPerformance.map((p, idx) => (
                                  <tr key={p.id} className="hover:bg-neutral-50/50">
                                    <td className="py-3.5 font-semibold text-neutral-900 pr-4">{p.title}</td>
                                    <td className="py-3.5 text-center text-neutral-500">{p.readingTime}</td>
                                    <td className="py-3.5 text-center font-bold text-neutral-800">{p.views.toLocaleString()}</td>
                                    <td className="py-3.5 text-center text-red-600 font-bold">{p.likes}</td>
                                    <td className="py-3.5 text-right font-bold text-neutral-900">
                                      {idx === 0 ? "🔥 Core Impact" : idx === 1 ? "📈 Elevating" : "Stable"}
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        </div>

                      </div>
                    ) : (
                      <p className="sky italic text-sm text-neutral-500">Retrieving tactical analytics parameters...</p>
                    )}
                  </div>
                )}

                {/* SUB TAB: MANAGE ARTICLES */}
                {adminTab === "posts" && (
                  <div className="bg-white rounded-xl border border-neutral-200 p-5 space-y-4">
                    <div className="flex items-center justify-between border-b border-neutral-100 pb-3 flex-wrap gap-2">
                      <h3 className="text-sm font-bold uppercase tracking-wider text-neutral-600">
                        Publications Management Directory ({posts.length})
                      </h3>
                      <button
                        onClick={handleOpenCreateModal}
                        className="bg-neutral-900 text-white font-bold text-[11px] uppercase tracking-wider py-1.5 px-3 rounded hover:bg-neutral-800 transition-colors"
                      >
                        + Create Article
                      </button>
                    </div>

                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse text-xs">
                        <thead>
                          <tr className="border-b border-neutral-200 text-neutral-400 font-bold uppercase tracking-wider">
                            <th className="pb-3">Title / Core info</th>
                            <th className="pb-3">Category</th>
                            <th className="pb-3">Author</th>
                            <th className="pb-3 text-center">Published Status</th>
                            <th className="pb-3 text-center">XML URL Slug</th>
                            <th className="pb-3 text-center">Yoast Links</th>
                            <th className="pb-3 text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-neutral-100 font-medium text-neutral-700">
                          {posts.map(post => {
                            // Check authors permissions to edit this post
                            const isAuthoredByMeOrAdmin = activeUser.role === "admin" || post.author.name === activeUser.username;
                            return (
                              <tr key={post.id} className="hover:bg-neutral-50/50">
                                <td className="py-3 pr-4 max-w-[220px]">
                                  <span className="block font-semibold text-neutral-900 truncate" title={post.title}>
                                    {post.title}
                                  </span>
                                  <span className="block text-[10px] text-neutral-400 -mt-0.5">{post.createdAt}</span>
                                </td>
                                <td className="py-3 font-semibold text-brand-orange">{post.category}</td>
                                <td className="py-3 text-neutral-500">{post.author.name}</td>
                                <td className="py-3 text-center">
                                  <span className={`inline-block text-[9px] font-bold uppercase tracking-wider py-0.5 px-2 rounded-full ${
                                    post.published 
                                      ? "bg-green-150 text-green-700 border border-green-200/50" 
                                      : "bg-amber-150 text-amber-700 border border-amber-200/50"
                                  }`}>
                                    {post.published ? "Active" : "Draft"}
                                  </span>
                                </td>
                                <td className="py-3 text-center font-mono font-bold text-neutral-500 truncate max-w-[120px]" title={`/blogs/${post.slug}`}>
                                  {post.slug}
                                </td>
                                <td className="py-3 text-center">
                                  <div className="flex flex-col items-center gap-1 justify-center">
                                    <div className="flex items-center gap-1">
                                      <span className="inline-flex items-center gap-0.5 bg-green-50 text-green-700 text-[10px] font-extrabold px-1.5 py-0.5 rounded border border-green-200/50" title={`Incoming references to this post: ${siteLinkAnalysis[post.id]?.incomingCount ?? 0}`}>
                                        In: {siteLinkAnalysis[post.id]?.incomingCount ?? 0}
                                      </span>
                                      <span className="inline-flex items-center gap-0.5 bg-blue-50 text-blue-700 text-[10px] font-extrabold px-1.5 py-0.5 rounded border border-blue-200/50" title={`Outgoing referrals in this post: ${siteLinkAnalysis[post.id]?.outgoingCount ?? 0}`}>
                                        Out: {siteLinkAnalysis[post.id]?.outgoingCount ?? 0}
                                      </span>
                                    </div>
                                    {(siteLinkAnalysis[post.id]?.isOrphan ?? true) ? (
                                      <span className="inline-block bg-red-50 text-red-700 text-[9px] font-black uppercase tracking-wider px-1.5 rounded border border-red-200/30 font-sans" title="Orphan Content! Add links from other pages.">
                                        Orphan
                                      </span>
                                    ) : (
                                      <span className="inline-block bg-green-50 text-green-700 text-[9px] font-black uppercase tracking-wider px-1.5 rounded border border-green-200/30 font-sans">
                                        Safe
                                      </span>
                                    )}
                                  </div>
                                </td>
                                <td className="py-3 text-right">
                                  {isAuthoredByMeOrAdmin ? (
                                    <div className="flex justify-end gap-1.5">
                                      <button
                                        onClick={() => handleOpenEditModal(post)}
                                        className="p-1 px-2.5 bg-neutral-100 hover:bg-neutral-200 rounded text-neutral-700 flex items-center gap-1 transition-all"
                                        title="Edit post body / SEO meta metadata"
                                      >
                                        <Edit3 className="h-3 w-3" /> Edit
                                      </button>
                                      <button
                                        onClick={() => handleDeletePost(post.id)}
                                        className="p-1 px-2.5 bg-red-50 hover:bg-red-100 rounded text-red-600 transition-all"
                                        title="Wipe research file"
                                      >
                                        <Trash2 className="h-3 w-3" />
                                      </button>
                                    </div>
                                  ) : (
                                    <span className="text-[10px] text-neutral-400 italic">No permission</span>
                                  )}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* SUB TAB: COMMENTS DISCUSSION MODERATION */}
                {adminTab === "comments" && activeUser.role === "admin" && (
                  <div className="bg-white rounded-xl border border-neutral-200 p-5 space-y-4">
                    <h3 className="text-sm font-bold uppercase tracking-wider text-neutral-600 border-b border-neutral-100 pb-3">
                      Global Moderation Console ({allComments.length} submissions)
                    </h3>

                    {allComments.length === 0 ? (
                      <p className="text-neutral-500 text-xs italic">No comments filed on server system logs.</p>
                    ) : (
                      <div className="space-y-4">
                        {allComments.map(c => (
                          <div 
                            key={c.id}
                            className={`p-4 rounded-xl border flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 transition-all ${
                              c.flagged
                                ? "bg-red-50/30 border-red-200 shadow-sm"
                                : c.approved 
                                  ? "bg-neutral-50/50 border-neutral-200" 
                                  : "bg-[#ff8c00]/5 border-[#ff8c00]/30 shadow-xs"
                            }`}
                          >
                            <div className="flex gap-3">
                              <img src={c.authorAvatar} alt="" className="h-9 w-9 rounded-full object-cover shrink-0" />
                              <div className="space-y-1">
                                <div className="flex items-center gap-1.5 flex-wrap">
                                  <span className="text-sm font-bold text-neutral-900">{c.authorName}</span>
                                  <span className="text-[10px] text-neutral-400">on</span>
                                  <button
                                    onClick={() => {
                                      const relatedPost = posts.find(p=>p.id === c.postId);
                                      if (relatedPost) handleViewPost(relatedPost);
                                    }}
                                    className="text-[11px] font-bold text-brand-orange hover:underline truncate max-w-[200px]"
                                    title="Click to view publication article"
                                  >
                                    {c.postTitle}
                                  </button>
                                </div>
                                <p className="text-xs text-neutral-600 leading-relaxed font-sans">{c.content}</p>
                                
                                {c.flagged && (
                                  <div className="bg-red-100/50 border border-red-350/50 rounded-lg p-2.5 my-2 flex items-start gap-2 max-w-lg">
                                    <Flag className="h-3.5 w-3.5 text-red-650 fill-red-550 shrink-0 mt-0.5" />
                                    <div>
                                      <p className="text-[9px] font-extrabold text-red-700 uppercase tracking-wider">Reported for Moderation Review</p>
                                      <p className="text-xs text-red-950 font-bold mt-0.5">Report Reason: {c.flagReason}</p>
                                    </div>
                                  </div>
                                )}

                                <span className="block text-[9px] text-neutral-400 font-mono">ID: {c.id} • Posted: {new Date(c.createdAt).toLocaleString()}</span>
                              </div>
                            </div>

                            <div className="flex items-center gap-2 shrink-0 self-end sm:self-start">
                              {c.flagged && (
                                <button
                                  onClick={() => handleClearCommentFlag(c.id)}
                                  className="py-1 px-2.5 bg-neutral-100 hover:bg-neutral-200 text-neutral-700 font-bold rounded text-[10px] uppercase transition-all"
                                  title="Dismiss report flag safely"
                                >
                                  Clear Report
                                </button>
                              )}
                              {c.approved ? (
                                <button
                                  onClick={() => handleApproveComment(c.id, false)}
                                  className="py-1 px-2.5 bg-amber-50 hover:bg-amber-100 text-amber-700 font-bold rounded text-[10px] uppercase transition-all"
                                >
                                  Unapprove
                                </button>
                              ) : (
                                <button
                                  onClick={() => handleApproveComment(c.id, true)}
                                  className="py-1.5 px-3 bg-[#ff5f00] text-white font-bold rounded text-[10px] uppercase tracking-wider hover:bg-brand-orange transition-all inline-flex items-center gap-1"
                                >
                                  <Check className="h-3 w-3" /> Approve Remark
                                </button>
                              )}
                              <button
                                onClick={() => handleDeleteComment(c.id)}
                                className="p-1.5 bg-red-50 hover:bg-red-100 text-red-600 rounded transition-all"
                                title="Delete comment permanently"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>

                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* SUB TAB: CONTACTS ENQUIRIES */}
                {adminTab === "enquiries" && activeUser.role === "admin" && (
                  <div className="bg-white rounded-xl border border-neutral-200 p-5 space-y-4">
                    <h3 className="text-sm font-bold uppercase tracking-wider text-neutral-600 border-b border-neutral-100 pb-3">
                      Client Contact Enquiries Inbox ({adminMessages.length})
                    </h3>

                    {adminMessages.length === 0 ? (
                      <p className="text-neutral-500 text-xs italic">No advisory messages recorded in server database.</p>
                    ) : (
                      <div className="space-y-4 font-sans text-neutral-700">
                        {adminMessages.map(msg => (
                          <div 
                            key={msg.id}
                            className="p-5 rounded-xl border border-neutral-200 bg-neutral-50 space-y-3"
                          >
                            <div className="flex items-center justify-between border-b border-neutral-100 pb-2">
                              <div>
                                <span className="block text-sm font-bold text-neutral-900">{msg.name}</span>
                                <span className="block text-[11px] text-neutral-400 font-mono">{msg.email}</span>
                              </div>
                              <span className="text-[10px] text-neutral-500 font-semibold">{new Date(msg.createdAt).toLocaleString()}</span>
                            </div>
                            <div className="space-y-1">
                              <span className="text-[10px] text-brand-orange uppercase font-black tracking-wider block">Subject Classification</span>
                              <span className="block text-xs font-bold text-neutral-800">{msg.subject}</span>
                            </div>
                            <div className="space-y-1">
                              <span className="text-[10px] text-neutral-400 uppercase font-black tracking-wider block">Message Transmission</span>
                              <p className="text-xs text-neutral-600 leading-relaxed italic pr-4">"{msg.message}"</p>
                            </div>
                            <div className="flex gap-2 pt-1.5 border-t border-neutral-200/50 justify-end">
                              <a 
                                href={`mailto:${msg.email}?subject=RE: Savannah Advising - ${msg.subject}`}
                                className="bg-black text-[10px] text-white font-bold px-3 py-1.5 rounded uppercase tracking-wider transition-all"
                              >
                                Dispatch Remote Mail Response
                              </a>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* SUB TAB: CONSERVATION PROJECTS MANAGEMENT */}
                {adminTab === "projects" && activeUser.role === "admin" && (
                  <div className="bg-white rounded-xl border border-neutral-200 p-5 space-y-4">
                    <div className="flex items-center justify-between border-b border-neutral-100 pb-3 flex-wrap gap-2">
                      <h3 className="text-sm font-bold uppercase tracking-wider text-neutral-600">
                        Biodiversity Project Registry Management ({projects.length})
                      </h3>
                      <button
                        onClick={handleOpenCreateProjectModal}
                        className="bg-[#ff5f00] text-white font-bold text-[11px] uppercase tracking-wider py-1.5 px-3 rounded hover:bg-[#ff8c00] transition-colors"
                      >
                        + Create Project
                      </button>
                    </div>

                    {projects.length === 0 ? (
                      <p className="text-neutral-500 text-xs italic">No conservation registries found on server records.</p>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse text-xs">
                          <thead>
                            <tr className="border-b border-neutral-200 text-neutral-400 font-bold uppercase tracking-wider">
                              <th className="pb-3">Project Title</th>
                              <th className="pb-3">Scope Classification</th>
                              <th className="pb-3 text-center">Yoast Links</th>
                              <th className="pb-3 text-right">Actions</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-neutral-100 font-medium text-neutral-700">
                            {projects.map(prj => (
                              <tr key={prj.id} className="hover:bg-neutral-50/50">
                                <td className="py-3 pr-4 max-w-[280px]">
                                  <div className="flex items-center gap-3 font-sans">
                                    <img 
                                      src={prj.image || "https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&w=120&q=80"} 
                                      alt={prj.imageAlt || prj.title || "Showcase preview image"} 
                                      className="h-10 w-10 object-cover rounded-lg bg-neutral-900 border border-neutral-200" 
                                    />
                                    <div>
                                      <span className="block font-semibold text-neutral-900 truncate" title={prj.title}>
                                        {prj.title}
                                      </span>
                                      <span className="block text-[10px] text-neutral-400 font-sans truncate max-w-[220px]">
                                        {prj.description.replace(/(<([^>]+)>)/gi, "").substring(0, 75)}...
                                      </span>
                                    </div>
                                  </div>
                                </td>
                                <td className="py-3">
                                  <span className="inline-block bg-[#ff5f00]/10 text-[#ff5f00] text-[9px] font-bold uppercase tracking-wider py-0.5 px-2.5 rounded-full">
                                    {prj.category}
                                  </span>
                                </td>
                                <td className="py-3 text-center">
                                  <div className="flex flex-col items-center gap-1 justify-center">
                                    <div className="flex items-center gap-1">
                                      <span className="inline-flex items-center gap-0.5 bg-green-50 text-green-700 text-[10px] font-extrabold px-1.5 py-0.5 rounded border border-green-200/50" title="Incoming referrals to this project">
                                        In: {siteLinkAnalysis[prj.id]?.incomingCount ?? 0}
                                      </span>
                                      <span className="inline-flex items-center gap-0.5 bg-blue-50 text-blue-700 text-[10px] font-extrabold px-1.5 py-0.5 rounded border border-blue-200/50" title="Outgoing links in project description">
                                        Out: {siteLinkAnalysis[prj.id]?.outgoingCount ?? 0}
                                      </span>
                                    </div>
                                    {(siteLinkAnalysis[prj.id]?.isOrphan ?? true) ? (
                                      <span className="inline-block bg-red-50 text-red-700 text-[9px] font-black uppercase tracking-wider px-1.5 rounded border border-red-200/30" title="Orphan content warning">
                                        Orphan
                                      </span>
                                    ) : (
                                      <span className="inline-block bg-green-50 text-green-700 text-[9px] font-black uppercase tracking-wider px-1.5 rounded border border-green-200/30 font-sans">
                                        Safe
                                      </span>
                                    )}
                                  </div>
                                </td>
                                <td className="py-3 text-right">
                                  <div className="flex justify-end gap-1.5">
                                    <button
                                      onClick={() => handleOpenEditProjectModal(prj)}
                                      className="p-1 px-2.5 bg-neutral-100 hover:bg-neutral-200 rounded text-neutral-700 flex items-center gap-1 transition-all"
                                      title="Edit project scope metadata"
                                    >
                                      <Edit3 className="h-3 w-3" /> Edit
                                    </button>
                                    <button
                                      onClick={() => handleDeleteProject(prj.id)}
                                      className="p-1 px-2.5 bg-red-50 hover:bg-red-100 rounded text-red-600 transition-all"
                                      title="Wipe project register"
                                    >
                                      <Trash2 className="h-3 w-3" />
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                )}

                {/* SUB TAB: ECOSYSTEM CATEGORIES MANAGEMENT */}
                {adminTab === "categories" && activeUser.role === "admin" && (
                  <div className="bg-white rounded-xl border border-neutral-200 p-5 space-y-4">
                    <div className="flex items-center justify-between border-b border-neutral-100 pb-3 flex-wrap gap-2">
                      <div>
                        <h3 className="text-sm font-bold uppercase tracking-wider text-neutral-600">
                          Ecosystem Category Directory ({categories.length})
                        </h3>
                        <p className="text-[10px] text-neutral-400 font-sans mt-0.5">
                          Manage tags and classification taxonomy across publication modules.
                        </p>
                      </div>
                      {!showCategoryForm && (
                        <button
                          onClick={handleOpenCreateCategoryForm}
                          className="bg-[#ff5f00] text-white font-bold text-[11px] uppercase tracking-wider py-1.5 px-3 rounded hover:bg-[#ff8c00] transition-colors flex items-center gap-1 shadow-sm font-sans"
                        >
                          + Create Category
                        </button>
                      )}
                    </div>

                    {/* Inline Form for Create or Update Category */}
                    {showCategoryForm && (
                      <div className="bg-[#fcfcf9] p-4 rounded-xl border border-neutral-200 space-y-4 font-sans">
                        <div className="flex items-center justify-between border-b border-neutral-100 pb-2">
                          <h4 className="text-xs font-bold uppercase tracking-wider text-[#ff5f00]">
                            {isEditingCategory ? "Edit Ecosystem Category" : "Register New Category"}
                          </h4>
                          <button
                            onClick={() => setShowCategoryForm(false)}
                            className="text-neutral-400 hover:text-neutral-600 p-1"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </div>

                        <form onSubmit={handleCreateOrUpdateCategory} className="space-y-4">
                          {categoryFormError && (
                            <div className="text-red-500 text-xs bg-red-50 border border-red-100 p-2.5 rounded-lg flex items-center gap-2">
                              <AlertCircle className="h-4 w-4 shrink-0" />
                              <span>{categoryFormError}</span>
                            </div>
                          )}

                          <div className="space-y-4">
                            <div>
                              <label className="block text-[10px] font-bold uppercase tracking-wider text-neutral-400 mb-1.5">
                                Category Name <span className="text-red-500">*</span>
                              </label>
                              <input
                                type="text"
                                value={categoryForm.name}
                                onChange={e => {
                                  const val = e.target.value;
                                  const autoSlug = val.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
                                  setCategoryForm({ ...categoryForm, name: val, slug: categoryForm.slug ? categoryForm.slug : autoSlug });
                                }}
                                placeholder="Briefly state category concept (e.g. Blue Canopy, Wildlife Care)"
                                className="w-full bg-white border border-neutral-200 p-2.5 text-xs rounded outline-none focus:border-[#ff5f00] text-neutral-800"
                                required
                              />
                            </div>

                            <div>
                              <div className="flex justify-between items-center mb-1.5">
                                <label className="block text-[10px] font-bold uppercase tracking-wider text-neutral-400">
                                  Category Slug <span className="text-red-500">*</span>
                                </label>
                                <button
                                  type="button"
                                  onClick={() => {
                                    const suggested = categoryForm.name
                                      .toLowerCase()
                                      .replace(/[^a-z0-9]+/g, "-")
                                      .replace(/(^-|-$)/g, "");
                                    setCategoryForm({ ...categoryForm, slug: suggested });
                                  }}
                                  className="text-[10px] font-bold text-[#ff5f00] hover:underline uppercase cursor-pointer"
                                >
                                  Generate Slug
                                </button>
                              </div>
                              <input
                                type="text"
                                value={categoryForm.slug}
                                onChange={e => {
                                  const updatedSlug = e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "");
                                  setCategoryForm({ ...categoryForm, slug: updatedSlug });
                                }}
                                placeholder="e.g. blue-canopy (alphanumeric and dashes only)"
                                className="w-full bg-white border border-neutral-200 p-2.5 text-xs rounded outline-none focus:border-[#ff5f00] text-neutral-800 font-mono"
                                required
                              />
                              <p className="text-[10px] text-neutral-400 mt-1">
                                Unique URL segment representing this category: <span className="font-bold text-[#ff5f00]">/{categoryForm.slug || "..."}</span>
                              </p>
                            </div>

                            <div>
                              <div className="flex justify-between items-center mb-1.5">
                                <label className="block text-[10px] font-bold uppercase tracking-wider text-neutral-400">
                                  Category URL Link
                                </label>
                                <button
                                  type="button"
                                  onClick={() => {
                                    const finalSlug = categoryForm.slug || categoryForm.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
                                    setCategoryForm({ ...categoryForm, url: `/blogs?category=${finalSlug}` });
                                  }}
                                  className="text-[10px] font-bold text-[#ff5f00] hover:underline uppercase cursor-pointer"
                                  title="Set default query filter url template"
                                >
                                  Default Filter Link
                                </button>
                              </div>
                              <input
                                type="text"
                                value={categoryForm.url}
                                onChange={e => setCategoryForm({ ...categoryForm, url: e.target.value })}
                                placeholder="e.g. /blogs?category=species or https://..."
                                className="w-full bg-white border border-neutral-200 p-2.5 text-xs rounded outline-none focus:border-[#ff5f00] text-neutral-800 font-mono"
                              />
                              <p className="text-[10px] text-neutral-400 mt-1">
                                Navigate target link when clicking this category on the portal. Defaults to <span className="font-bold">/blogs?category=[slug]</span>.
                              </p>
                            </div>

                            <div>
                              <div className="flex items-center justify-between mb-1.5 flex-wrap gap-2">
                                <label className="block text-[10px] font-bold uppercase tracking-wider text-neutral-400">
                                  Scientific / Scope Description (HTML support)
                                </label>
                                <div className="flex bg-neutral-100 rounded-lg p-0.5 text-[10px] font-bold">
                                  <button
                                    type="button"
                                    onClick={() => setCategoryEditorTab("write")}
                                    className={`px-3 py-1 rounded-md transition-all cursor-pointer ${categoryEditorTab === "write" ? "bg-white text-[#ff5f00] shadow-xs" : "text-neutral-500 hover:text-neutral-850"}`}
                                  >
                                    Write HTML
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setCategoryEditorTab("preview")}
                                    className={`px-3 py-1 rounded-md transition-all cursor-pointer ${categoryEditorTab === "preview" ? "bg-white text-[#ff5f00] shadow-xs" : "text-neutral-500 hover:text-neutral-850"}`}
                                  >
                                    Preview HTML
                                  </button>
                                </div>
                              </div>

                              {categoryEditorTab === "write" ? (
                                <div className="space-y-1.5">
                                  {/* Rich HTML Wrapping Toolbar */}
                                  <div className="flex flex-wrap gap-1 bg-neutral-50 border border-neutral-200 rounded-lg p-1.5 text-[10px] font-bold text-neutral-800">
                                    <button
                                      type="button"
                                      onClick={() => insertTextAtCursor(categoryDescRef, "<b>", "</b>", (v) => setCategoryForm({ ...categoryForm, description: v }), categoryForm.description)}
                                      className="py-1 px-2 border border-neutral-200 bg-white rounded hover:bg-neutral-100 cursor-pointer"
                                      title="Wrap Bold"
                                    >
                                      <b>B</b>
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => insertTextAtCursor(categoryDescRef, "<i>", "</i>", (v) => setCategoryForm({ ...categoryForm, description: v }), categoryForm.description)}
                                      className="py-1 px-2 border border-neutral-200 bg-white rounded hover:bg-neutral-100 cursor-pointer"
                                      title="Wrap Italic"
                                    >
                                      <i>I</i>
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => insertTextAtCursor(categoryDescRef, "<h3>", "</h3>", (v) => setCategoryForm({ ...categoryForm, description: v }), categoryForm.description)}
                                      className="py-1 px-1.5 border border-neutral-200 bg-white rounded hover:bg-neutral-100 cursor-pointer"
                                      title="Wrap H3"
                                    >
                                      H3
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => insertTextAtCursor(categoryDescRef, "<p>", "</p>", (v) => setCategoryForm({ ...categoryForm, description: v }), categoryForm.description)}
                                      className="py-1 px-1.5 border border-neutral-200 bg-white rounded hover:bg-neutral-100 cursor-pointer"
                                      title="Wrap P"
                                    >
                                      P
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => insertTextAtCursor(categoryDescRef, "<blockquote>", "</blockquote>", (v) => setCategoryForm({ ...categoryForm, description: v }), categoryForm.description)}
                                      className="py-1 px-1.5 border border-neutral-200 bg-white rounded hover:bg-neutral-100 cursor-pointer"
                                      title="Wrap Quote"
                                    >
                                      Quote
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => insertTextAtCursor(categoryDescRef, "<ul>\n  <li>", "</li>\n</ul>", (v) => setCategoryForm({ ...categoryForm, description: v }), categoryForm.description)}
                                      className="py-1 px-1.5 border border-neutral-200 bg-white rounded hover:bg-neutral-100 cursor-pointer font-sans"
                                      title="Wrap List"
                                    >
                                      List
                                    </button>
                                  </div>

                                  <textarea
                                    ref={categoryDescRef}
                                    value={categoryForm.description}
                                    onChange={(e) => setCategoryForm({ ...categoryForm, description: e.target.value })}
                                    placeholder="Provide detailed description markup. HTML elements of standard tags are highly supported."
                                    rows={5}
                                    className="w-full bg-white border border-neutral-200 p-2.5 text-xs rounded-lg shadow-inner outline-none focus:border-[#ff5f00] text-neutral-800 font-mono"
                                  />
                                </div>
                              ) : (
                                <div className="border border-neutral-200 bg-white p-3 rounded-lg min-h-[120px] max-h-[220px] overflow-y-auto text-xs font-sans text-neutral-800 leading-relaxed max-w-none prose prose-sm prose-p:mb-2 select-text">
                                  {categoryForm.description ? (
                                    <div 
                                      dangerouslySetInnerHTML={{ __html: categoryForm.description }} 
                                    />
                                  ) : (
                                    <p className="italic text-neutral-350">No descriptive scope preview available. Switch tab to start drafting parameters.</p>
                                  )}
                                </div>
                              )}
                            </div>
                          </div>

                          <div className="flex items-center justify-end gap-2 pt-2 border-t border-neutral-100">
                            <button
                              type="button"
                              onClick={() => setShowCategoryForm(false)}
                              className="px-3 py-1.5 text-neutral-500 hover:text-neutral-700 font-bold text-[10px] uppercase tracking-wider transition-colors"
                            >
                              Cancel
                            </button>
                            <button
                              type="submit"
                              className="px-4 py-1.5 bg-[#ff5f00] text-white font-bold text-[10px] uppercase tracking-wider rounded hover:bg-[#ff8c00] transition-colors shadow-sm"
                            >
                              {isEditingCategory ? "Save Parameters" : "Register Category"}
                            </button>
                          </div>
                        </form>
                      </div>
                    )}

                    {/* Filter and Search controls */}
                    <div className="flex items-center gap-3">
                      <div className="relative flex-1 max-w-sm">
                        <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-neutral-400" />
                        <input
                          type="text"
                          value={categorySearchQuery}
                          onChange={e => setCategorySearchQuery(e.target.value)}
                          placeholder="Filter categories catalog..."
                          className="w-full bg-neutral-50/50 hover:bg-neutral-50 border border-neutral-200 pl-8 pr-3 py-1.5 text-xs rounded outline-none focus:bg-white focus:border-[#ff5f00] text-neutral-800 font-sans"
                        />
                        {categorySearchQuery && (
                          <button
                            onClick={() => setCategorySearchQuery("")}
                            className="absolute right-2.5 top-2.5 text-neutral-400 hover:text-neutral-600"
                          >
                            <X className="h-3 w-3" />
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Table List of Categories */}
                    {categories.length === 0 ? (
                      <p className="text-neutral-500 text-xs italic py-4 text-center">No categories registered on server. Initializing default index parameters...</p>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse text-xs">
                          <thead>
                            <tr className="border-b border-neutral-200 text-neutral-300 font-bold uppercase tracking-wider font-sans">
                              <th className="pb-3 w-1/5 text-neutral-400 dark:text-neutral-500">Category Title</th>
                              <th className="pb-3 w-1/12 text-neutral-400 dark:text-neutral-500">Slug URL Key</th>
                              <th className="pb-3 w-1/5 text-neutral-400 dark:text-neutral-500">Navigation URL</th>
                              <th className="pb-3 w-1/4 text-neutral-400 dark:text-neutral-500">Taxonomic/Scope Description</th>
                              <th className="pb-3 w-1/12 text-neutral-400 dark:text-neutral-500">Date</th>
                              <th className="pb-3 w-1/12 text-center text-neutral-400 dark:text-neutral-500">Yoast Links</th>
                              <th className="pb-3 text-right text-neutral-400 dark:text-neutral-500">Actions</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-neutral-100 dark:divide-neutral-850 font-medium text-neutral-700 dark:text-neutral-300 font-sans">
                            {categories
                              .filter(c => {
                                if (!categorySearchQuery) return true;
                                const q = categorySearchQuery.toLowerCase();
                                return c.name.toLowerCase().includes(q) || c.description.toLowerCase().includes(q) || (c.slug && c.slug.toLowerCase().includes(q)) || (c.url && c.url.toLowerCase().includes(q));
                              })
                              .map(cat => (
                                <tr key={cat.id} className="hover:bg-neutral-50/50 dark:hover:bg-[#1a1b18]/40 transition-colors">
                                  <td className="py-3 pr-4 font-semibold text-neutral-900 dark:text-white">
                                    <div className="flex items-center gap-2">
                                      <span className="h-2 w-2 rounded-full bg-[#ff5f00] animate-pulse font-sans"></span>
                                      {cat.name}
                                    </div>
                                  </td>
                                  <td className="py-3 pr-4 font-mono text-neutral-500 dark:text-neutral-400 text-[11px]">
                                    <span className="px-1.5 py-0.5 rounded bg-[#ff5f00]/5 text-[#ff5f00] font-black tracking-wide border border-[#ff5f00]/10">
                                      /{cat.slug || cat.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}
                                    </span>
                                  </td>
                                  <td className="py-3 pr-4 font-mono text-[11px] max-w-[170px] truncate" title={cat.url}>
                                    <a
                                      href={cat.url || `/blogs?category=${cat.slug}`}
                                      className="text-[#ff5f00] hover:underline font-bold inline-flex items-center gap-1"
                                      title="Open category portal link"
                                    >
                                      {cat.url || `/blogs?category=${cat.slug}`}
                                    </a>
                                  </td>
                                  <td className="py-3 text-neutral-500 dark:text-neutral-400 text-[11px] pr-4 leading-relaxed max-w-[200px] truncate" title={cat.description}>
                                    {cat.description || <span className="italic text-neutral-400/55">No descriptive scope declared.</span>}
                                  </td>
                                  <td className="py-3 text-neutral-400 dark:text-neutral-400 whitespace-nowrap text-[11px]">
                                    {cat.createdAt}
                                  </td>
                                  <td className="py-3 text-center whitespace-nowrap">
                                    <div className="flex flex-col items-center gap-1 justify-center">
                                      <div className="flex items-center gap-1">
                                        <span className="inline-flex items-center gap-0.5 bg-green-50 text-green-700 text-[10px] font-extrabold px-1.5 py-0.5 rounded border border-green-200/50" title={`Incoming references to this category: ${siteLinkAnalysis[cat.id]?.incomingCount ?? 0}`}>
                                          In: {siteLinkAnalysis[cat.id]?.incomingCount ?? 0}
                                        </span>
                                        <span className="inline-flex items-center gap-0.5 bg-blue-50 text-blue-700 text-[10px] font-extrabold px-1.5 py-0.5 rounded border border-blue-200/50" title={`Outgoing referrals in this category: ${siteLinkAnalysis[cat.id]?.outgoingCount ?? 0}`}>
                                          Out: {siteLinkAnalysis[cat.id]?.outgoingCount ?? 0}
                                        </span>
                                      </div>
                                      {(siteLinkAnalysis[cat.id]?.isOrphan ?? true) ? (
                                        <span className="inline-block bg-red-50 text-red-700 text-[9px] font-black uppercase tracking-wider px-1.5 rounded border border-red-200/30 font-sans" title="Orphan Content! Add links from other pages.">
                                          Orphan
                                        </span>
                                      ) : (
                                        <span className="inline-block bg-green-50 text-green-700 text-[9px] font-black uppercase tracking-wider px-1.5 rounded border border-green-200/30 font-sans">
                                          Safe
                                        </span>
                                      )}
                                    </div>
                                  </td>
                                  <td className="py-3 text-right">
                                    <div className="flex justify-end gap-1.5">
                                      <button
                                        onClick={() => handleOpenEditCategoryForm(cat)}
                                        className="p-1 px-2.5 bg-neutral-100 hover:bg-neutral-200 rounded text-neutral-700 flex items-center gap-1 transition-all"
                                        title="Configure category metadata"
                                      >
                                        <Edit3 className="h-3 w-3" /> Edit
                                      </button>
                                      <button
                                        onClick={() => handleDeleteCategory(cat.id)}
                                        className="p-1 px-2.5 bg-red-50 hover:bg-red-100 rounded text-red-600 transition-all font-sans"
                                        title="Revoke classification category"
                                      >
                                        <Trash2 className="h-3 w-3" />
                                      </button>
                                    </div>
                                  </td>
                                </tr>
                              ))}
                          </tbody>
                        </table>
                      </div>
                    )}

                    {/* Integrated Dynamic Editorial Section */}
                    <div className="border-t border-neutral-100 pt-6">
                      <DynamicNarrativeSection pageKey="categories" />
                    </div>
                  </div>
                )}

                {adminTab === "seo-audit" && activeUser?.role === "admin" && (
                  <SeoAuditPanel
                    posts={posts}
                    pagesContent={pagesContent}
                    projects={projects}
                    categories={categories}
                    services={services}
                    siteLinkAnalysis={siteLinkAnalysis}
                    onEditPost={handleOpenEditModal}
                    onSelectTab={setCurrentTab}
                    onSelectAdminTab={setAdminTab}
                  />
                )}

                {(adminTab === "media") && (activeUser?.role === "admin" || activeUser?.role === "author") && (
                  <MediaLibraryView
                    mediaList={mediaList}
                    loadingMedia={loadingMedia}
                    onUpload={handleUploadMedia}
                    onDelete={handleDeleteMedia}
                    mediaFilter={mediaFilter}
                    onSetFilter={setMediaFilter}
                    triggerToast={triggerToast}
                    isAdmin={activeUser?.role === "admin"}
                  />
                )}

                {adminTab === "stories-discover" && (activeUser?.role === "admin" || activeUser?.role === "author") && (
                  <WebStoriesManagerView
                    stories={storiesList}
                    mediaFiles={mediaList}
                    onAddStory={handleCreateStory}
                    onUpdateStory={handleUpdateStory}
                    onDeleteStory={handleDeleteStory}
                    onOpenPreview={(story) => setSelectedStoryForReader(story)}
                    activeUserId={activeUser?.id}
                    onUploadSuccess={fetchMedia}
                  />
                )}

              </div>
            )}

            {currentTab === "page-editor" && (
              <div className="space-y-8 animate-fade-in">
                {/* Security Role Safeguard */}
                {(!activeUser || activeUser.role !== "admin") ? (
                  <div className="max-w-md mx-auto text-center py-16 px-4 bg-[#fdfdfb] dark:bg-[#1a1b18] rounded-3xl border border-neutral-200 dark:border-neutral-850 shadow-md space-y-6">
                    <div className="bg-red-50 dark:bg-red-950/20 text-red-600 dark:text-red-400 h-16 w-16 rounded-full flex items-center justify-center mx-auto border border-red-100 dark:border-red-900/40">
                      <Lock className="h-7 w-7" />
                    </div>
                    <div className="space-y-2">
                       <h2 className="font-display font-black text-xl text-neutral-950 dark:text-white tracking-tight">
                        Administrative Credentials Required
                      </h2>
                      <p className="text-neutral-500 text-xs sm:text-sm leading-relaxed">
                        The sovereign Rich Editor workspace is restricted to verified general administrators. Please login as an admin to customize live portal content modules.
                      </p>
                    </div>
                    <button
                      onClick={() => setShowLoginModal(true)}
                      className="bg-[#ff5f00] hover:bg-[#ff8c00] text-white font-bold text-xs uppercase tracking-wider px-6 py-3 rounded-xl transition-all cursor-pointer inline-flex items-center gap-1.5 mx-auto"
                      type="button"
                    >
                      <User className="h-3.5 w-3.5" />
                      Admin Authorization Login
                    </button>
                  </div>
                ) : (
                  <div className="space-y-8">
                    {/* Header Banner */}
                    <div className="bg-neutral-900 text-white p-6 sm:p-8 rounded-2xl flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border border-neutral-800 shadow-sm">
                      <div className="space-y-1 text-left">
                        <span className="text-[10px] bg-brand-orange font-black uppercase py-0.5 px-2 rounded tracking-widest text-center inline-block">
                          Active Publisher Session (Admin)
                        </span>
                        <h1 className="font-display font-black text-2xl tracking-tight text-white">
                          Sovereign Rich Editor Workspace
                        </h1>
                        <p className="text-xs text-neutral-400 max-w-xl">
                          Select any standing page category, write HTML-rich content in the dynamic Rich Editor interactive workbench, and publish instantly across our global registries.
                        </p>
                      </div>
                      
                      <div className="flex gap-2 shrink-0">
                        <button
                          onClick={handleSavePageContent}
                          disabled={savingPage}
                          className="bg-[#ff5f00] hover:bg-[#ff8c00] text-white font-bold text-xs uppercase tracking-wider px-5 py-3 rounded-lg shadow-sm cursor-pointer disabled:opacity-50 transition-all flex items-center gap-1.5"
                        >
                          <Sliders className="h-4 w-4" />
                          {savingPage ? "Publishing Records..." : "Commit Page Update"}
                        </button>
                      </div>
                    </div>

                    {/* Main Workbench Grid */}
                    <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                      {/* Left Column - Main editing canvas */}
                      <div className="lg:col-span-3 space-y-6">
                        <div className="bg-white dark:bg-[#1a1b18] rounded-2xl border border-neutral-200 dark:border-neutral-850 shadow-xs overflow-hidden">
                          {/* Page Selection and Tab header */}
                          <div className="p-4 bg-neutral-50 dark:bg-[#232521] border-b border-neutral-100 dark:border-neutral-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                            <div className="flex items-center gap-3">
                              <span className="text-xs font-bold text-neutral-500 dark:text-neutral-400 uppercase tracking-wider">
                                Select Page to Edit:
                              </span>
                              <select
                                value={selectedEditPage}
                                onChange={(e) => handleSelectPageToEdit(e.target.value)}
                                className="bg-white dark:bg-[#1a1b18] border border-neutral-350 dark:border-neutral-800 text-neutral-850 dark:text-neutral-200 text-xs font-bold py-1.5 px-3 rounded-md focus:outline-hidden focus:border-[#ff5f05]"
                              >
                                <option value="home">Home Page Portal</option>
                                <option value="about">About Us History</option>
                                <option value="projects">Projects Corridors</option>
                                <option value="services">Services Technical Sheets</option>
                                <option value="blogs">Blogs Directory</option>
                                <option value="categories">Ecosystem Categories Directory</option>
                                <option value="contact">Contact Framework</option>
                                <option value="page-editor">Rich Editor Handbook</option>
                              </select>
                            </div>

                            <div className="flex bg-neutral-150 dark:bg-neutral-850 p-1 rounded-lg border border-neutral-250 dark:border-neutral-800">
                              <button
                                onClick={() => setPageEditorTab("write")}
                                className={`text-[10px] uppercase tracking-wider font-extrabold px-3 py-1.5 rounded-md cursor-pointer transition-all ${
                                  pageEditorTab === "write"
                                    ? "bg-[#ff5f00] text-white shadow-xs"
                                    : "text-neutral-500 dark:text-neutral-400 hover:text-neutral-805 dark:hover:text-neutral-250"
                                }`}
                              >
                                Edit Markup
                              </button>
                              <button
                                onClick={() => setPageEditorTab("preview")}
                                className={`text-[10px] uppercase tracking-wider font-extrabold px-3 py-1.5 rounded-md cursor-pointer transition-all ${
                                  pageEditorTab === "preview"
                                    ? "bg-[#ff5f00] text-white shadow-xs"
                                    : "text-neutral-500 dark:text-neutral-400 hover:text-neutral-805 dark:hover:text-neutral-250"
                                }`}
                              >
                                Visual Live Preview
                              </button>
                            </div>
                          </div>

                          {pageEditorTab === "write" ? (
                            <div className="flex flex-col">
                              {/* Quick Markup Formatting Toolbar */}
                              <div className="flex flex-wrap items-center gap-1.5 p-2 bg-neutral-100/50 dark:bg-neutral-800/20 border-b border-neutral-200 dark:border-neutral-800/80 text-xs text-neutral-600 dark:text-neutral-405 font-medium">
                                <span className="text-[10px] uppercase font-black text-neutral-450 px-2 tracking-widest text-center shrink-0">Tags:</span>
                                <button
                                  type="button"
                                  onClick={() => handleInsertHtmlTag("<h3>", "</h3>")}
                                  className="py-1 px-2.5 bg-white dark:bg-[#1a1b18] hover:bg-neutral-50 border border-neutral-250 dark:border-neutral-800 hover:border-[#ff5f00] rounded text-neutral-800 dark:text-neutral-200 transition-all font-bold cursor-pointer"
                                  title="Wrap in main section header (h3)"
                                >
                                  Heading (H3)
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleInsertHtmlTag("<p>", "</p>")}
                                  className="py-1 px-2.5 bg-white dark:bg-[#1a1b18] hover:bg-neutral-50 border border-neutral-250 dark:border-neutral-800 hover:border-[#ff5f00] rounded text-neutral-800 dark:text-neutral-200 transition-all cursor-pointer font-serif italic"
                                  title="Wrap in normal paragraph (p)"
                                >
                                  Paragraph (P)
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleInsertHtmlTag("<strong>", "</strong>")}
                                  className="py-1 px-2.5 bg-white dark:bg-[#1a1b18] hover:bg-neutral-50 border border-neutral-250 dark:border-neutral-800 hover:border-[#ff5f00] rounded text-neutral-800 dark:text-neutral-200 transition-all font-black cursor-pointer"
                                  title="Wrap in bold emphasis (strong)"
                                >
                                  Bold
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleInsertHtmlTag("<blockquote>", "</blockquote>")}
                                  className="py-1 px-2.5 bg-white dark:bg-[#1a1b18] hover:bg-neutral-50 border border-neutral-250 dark:border-neutral-800 hover:border-[#ff5f00] rounded text-neutral-800 dark:text-neutral-200 transition-all italic border-l-4 border-l-brand-orange pl-1.5 cursor-pointer"
                                  title="Wrap in left-bordered block quotation (blockquote)"
                                >
                                  Blockquote
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleInsertHtmlTag("<ul>\n  <li>", "</li>\n  <li>item 2</li>\n</ul>")}
                                  className="py-1 px-2.5 bg-white dark:bg-[#1a1b18] hover:bg-neutral-50 border border-neutral-250 dark:border-neutral-800 hover:border-[#ff5f00] rounded text-neutral-800 dark:text-neutral-200 transition-all cursor-pointer"
                                  title="Instantiate unordered list block (ul/li)"
                                >
                                  Bullet List
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleInsertHtmlTag("<code>", "</code>")}
                                  className="py-1 px-2.5 bg-white dark:bg-[#1a1b18] hover:bg-neutral-50 border border-neutral-250 dark:border-neutral-800 hover:border-[#ff5f00] rounded text-neutral-600 dark:text-neutral-400 font-mono transition-all cursor-pointer text-[11px]"
                                  title="Wrap in clean monospace inline code snippet (code)"
                                >
                                  Code
                                </button>
                              </div>

                              <textarea
                                ref={pageEditorContentRef}
                                value={editorContent}
                                onChange={(e) => setEditorContent(e.target.value)}
                                className="w-full h-[500px] p-6 bg-[#fafafa] dark:bg-[#1e1f1c] text-neutral-850 dark:text-neutral-150 font-mono text-sm leading-relaxed focus:outline-hidden focus:bg-white focus:ring-1 focus:ring-[#ff5f00]/50 select-text resize-y border-none"
                                placeholder="Compose pristine HTML markup here..."
                              />
                            </div>
                          ) : (
                            <div className="p-6 sm:p-10 select-text bg-white dark:bg-[#151614] min-h-[500px] text-left">
                              {editorContent.trim() === "" ? (
                                <div className="text-center py-20 text-neutral-400 font-semibold text-xs">
                                  Editorial canvas is currently empty. Start composing content to view live preview.
                                </div>
                              ) : (
                                <div className="prose dark:prose-invert max-w-none text-neutral-700 dark:text-neutral-300 space-y-6">
                                  <div className="flex items-center gap-2 mb-6 border-b border-neutral-100 dark:border-neutral-850 pb-3">
                                    <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                                    <span className="text-[10px] font-black uppercase tracking-widest text-green-500">Live preview stream</span>
                                    <span className="text-[9px] font-mono text-neutral-400 dark:text-neutral-500 ml-auto uppercase bg-neutral-100 dark:bg-neutral-800 px-2 py-0.5 rounded">Active Draft</span>
                                  </div>
                                  <article 
                                    className="prose dark:prose-invert max-w-none text-neutral-700 dark:text-neutral-350 space-y-6 text-sm sm:text-base leading-relaxed
                                               prose-headings:font-display prose-headings:font-black prose-headings:tracking-tight prose-headings:text-neutral-950 dark:prose-headings:text-white
                                               prose-h3:text-lg sm:prose-h3:text-xl prose-h3:mt-8 prose-h3:mb-4
                                               prose-p:leading-relaxed prose-p:mb-5 
                                               prose-blockquote:border-l-4 prose-blockquote:border-[#ff5f00] prose-blockquote:pl-4 prose-blockquote:italic prose-blockquote:my-6 prose-blockquote:text-neutral-500 dark:prose-blockquote:text-neutral-400
                                               prose-ul:list-disc prose-ul:pl-6 prose-ul:my-5 prose-ul:space-y-1.5
                                               prose-code:bg-neutral-100 dark:prose-code:bg-neutral-855 prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded prose-code:font-mono prose-code:text-xs"
                                    dangerouslySetInnerHTML={{ __html: editorContent }}
                                  />
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Right Column - Publishing Details / Sidebar */}
                      <div className="space-y-6 text-left">
                        {/* Summary metrics card */}
                        <div className="bg-white dark:bg-[#1a1b18] p-6 rounded-2xl border border-neutral-200 dark:border-neutral-850 shadow-xs space-y-4">
                          <h3 className="font-display font-black text-sm text-neutral-900 dark:text-white uppercase tracking-wider pb-2 border-b border-neutral-150 dark:border-neutral-800 flex items-center gap-2">
                            <BookOpen className="h-4 w-4 text-[#ff5f00]" />
                            Draft Telemetry
                          </h3>
                          <div className="space-y-3 text-xs font-medium">
                            <div className="flex justify-between">
                              <span className="text-neutral-405">Target Page:</span>
                              <span className="text-neutral-850 dark:text-neutral-200 font-extrabold uppercase font-mono bg-neutral-100 dark:bg-[#232521] px-2 py-0.5 rounded">{selectedEditPage}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-neutral-405">Status:</span>
                              <span className="text-[#ff5f00] dark:text-brand-orange font-extrabold flex items-center gap-1">
                                <span className="w-1.5 h-1.5 bg-[#ff5f00] rounded-full animate-ping" /> Live Editing
                              </span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-neutral-405">Approx Length:</span>
                              <span className="text-[#ff5f00] font-black font-mono bg-[#ff5f00]/10 px-2.5 py-0.5 rounded">
                                {editorContent ? editorContent.split(/\s+/).filter(Boolean).length : 0} Words
                              </span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-neutral-405">Author:</span>
                              <span className="text-neutral-800 dark:text-neutral-300 font-semibold">{activeUser.username}</span>
                            </div>
                          </div>
                        </div>

                        {/* Live SEO Audit Report */}
                        <RealTimeSEOChecklist 
                          score={calculatePageSEO(selectedEditPage, editorContent, siteLinkAnalysis[`page-${selectedEditPage}`]).score} 
                          items={calculatePageSEO(selectedEditPage, editorContent, siteLinkAnalysis[`page-${selectedEditPage}`]).items} 
                          title="Page SEO Metric Checklist"
                          compact={true} 
                        />

                        {/* Compiler Guidelines card */}
                        <div className="bg-neutral-50 dark:bg-neutral-850 p-6 rounded-2xl border border-neutral-200 dark:border-neutral-800 shadow-xs space-y-4 text-xs font-semibold">
                          <h3 className="font-display font-black text-neutral-900 dark:text-white uppercase tracking-wider flex items-center gap-1.5">
                            <Sparkles className="h-4 w-4 text-[#ff5f00]" />
                            HTML Guidelines
                          </h3>
                          <ul className="space-y-2.5 text-neutral-500 dark:text-neutral-400 leading-relaxed font-sans list-decimal pl-4">
                            <li>Wrap main section headings in <code>&lt;h3&gt;...&lt;/h3&gt;</code> tags.</li>
                            <li>Wrap every body block inside <code>&lt;p&gt;...&lt;/p&gt;</code> elements.</li>
                            <li>Use <code>&lt;blockquote&gt;...&lt;/blockquote&gt;</code> for research quotes.</li>
                            <li>Keep the tone humble, factual, and scientifically grounded. Absolute target ceiling is 1200+ words per section.</li>
                          </ul>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

          </div>
        )}

      </main>

      {/* FOOTER BAR STYLING COMPLIANT WITH DESIGN MANDATE */}
      <footer className="bg-neutral-900 text-neutral-400 text-xs py-10 mt-16 border-t border-neutral-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-3 gap-8">
          
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              {appLogo ? (
                <img 
                  src={appLogo} 
                  alt="Logo" 
                  className="h-7 w-auto max-w-[85px] object-contain rounded-md"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <div className="h-6 w-6 rounded bg-[#ff5f00] text-white flex items-center justify-center font-black text-xs">
                  SE
                </div>
              )}
              <span className="font-display font-bold text-neutral-150 uppercase tracking-wider text-base">
                SHRAWAN EFFECTS
              </span>
            </div>
            <p className="leading-relaxed font-sans max-w-sm text-neutral-500 text-[11px]">
              Centering software architecture, interactive technical blogs, and dynamic cloud applications. Everything about modern technology is designed and explored.
            </p>
          </div>

          <div className="space-y-3 font-medium">
            <span className="block uppercase text-brand-yellow font-extrabold tracking-widest text-[11px]">Site Sections</span>
            <div className="grid grid-cols-2 gap-2 text-neutral-400 text-[11px]">
              <button onClick={() => { setCurrentTab("home"); setSelectedPost(null); }} className="text-left hover:text-white transition-colors">Home</button>
              <button onClick={() => { setCurrentTab("about"); setSelectedPost(null); }} className="text-left hover:text-white transition-colors">About</button>
              <button onClick={() => { setCurrentTab("projects"); setSelectedPost(null); }} className="text-left hover:text-white transition-colors">Projects</button>
              <button onClick={() => { setCurrentTab("services"); setSelectedPost(null); }} className="text-left hover:text-white transition-colors">Services</button>
              <button onClick={() => { setCurrentTab("blogs"); setSelectedPost(null); }} className="text-left hover:text-white transition-colors">Blogs</button>
              <button onClick={() => { setCurrentTab("contact"); setSelectedPost(null); }} className="text-left hover:text-white transition-colors">Contact</button>
            </div>
          </div>

          <div className="space-y-3">
            <span className="block uppercase text-brand-yellow font-extrabold tracking-widest text-[11px]">Sitemap Links</span>
            <p className="text-neutral-500 leading-relaxed font-sans text-[11px]">
              Access dynamic search engine indexing indices cleanly:
            </p>
            <div className="pt-1.5 flex flex-wrap gap-2">
              <a 
                href="/sitemap.xml" 
                target="_blank" 
                rel="noreferrer"
                className="inline-flex items-center gap-1 bg-neutral-800 text-brand-yellow px-2.5 py-1.5 rounded font-mono font-bold hover:bg-neutral-700 transition-colors"
              >
                /sitemap.xml <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          </div>

        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 border-t border-neutral-850 pt-8 mt-8 flex flex-col md:flex-row items-center justify-between text-[10px] text-neutral-500 font-extrabold uppercase tracking-[0.2em] gap-4">
          <div className="flex items-center gap-4">
            <span className="text-neutral-600">CONNECT:</span>
            {socialLinks.map((sl) => {
              const IconComponent = sl.icon === "Github" ? Github : sl.icon === "Linkedin" ? Linkedin : sl.icon === "Twitter" ? Twitter : Globe;
              return (
                <a
                  key={sl.id}
                  href={sl.url}
                  target="_blank"
                  rel="noreferrer"
                  title={sl.label}
                  className="text-neutral-450 hover:text-[#ff5f00] hover:scale-110 active:scale-95 transition-all duration-200"
                >
                  <IconComponent className="h-4 w-4" />
                </a>
              );
            })}
          </div>
          <div>&copy; {new Date().getFullYear()} Shrawan Effects. All rights reserved.</div>
          <div>V.2.4.0</div>
        </div>
      </footer>

      {/* MODAL: COMMENT MODERATION FLAG REPORT */}
      {commentToFlag && (
        <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-neutral-950/70 backdrop-blur-xs transition-opacity" onClick={() => setCommentToFlag(null)} />
          
          <div className="relative bg-white rounded-2xl max-w-md w-full p-6 sm:p-8 border border-neutral-200 shadow-2xl animate-scale-up space-y-6 z-10 text-left">
            <div className="flex items-center justify-between border-b border-neutral-100 pb-3">
              <div className="flex items-center gap-2">
                <Flag className="h-5 w-5 text-red-500" />
                <h3 className="font-display font-black text-lg text-neutral-900">
                  Flag Comment for Moderation
                </h3>
              </div>
              <button 
                onClick={() => setCommentToFlag(null)}
                className="text-neutral-400 hover:text-neutral-900 bg-neutral-100 p-1 rounded-full text-xs"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="text-neutral-500 text-xs leading-relaxed">
              You are flagging the comment by <span className="font-bold text-neutral-800">{commentToFlag.authorName}</span>. 
              The system administration will inspect this remark to verify consistency with scientific accuracy, environmental policies, or potential spam.
            </p>

            <div className="bg-neutral-50 p-3 rounded-lg border border-neutral-200 text-xs italic text-neutral-600 font-mono line-clamp-3">
              "{commentToFlag.content}"
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-bold text-neutral-600 uppercase tracking-wide">
                Reason for Reporting <span className="text-red-500">*</span>
              </label>
              <select
                value={flagReasonText}
                onChange={(e) => setFlagReasonText(e.target.value)}
                className="w-full bg-white border border-neutral-300 rounded-lg py-2 px-3 focus:outline-hidden focus:border-red-500 text-xs font-semibold"
              >
                <option value="">-- Select Report Reason --</option>
                <option value="Spam, advertising, or promotional link clutter">Spam / Advertising</option>
                <option value="Inappropriate, harassment, or offensive language">Inappropriate / Harassment</option>
                <option value="Scientifically inaccurate or duplicate misinformation">Misinformation</option>
                <option value="Violation of environmental research standards">Policy Violation</option>
                <option value="Other reason">Other</option>
              </select>
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-neutral-100">
              <button
                type="button"
                onClick={() => setCommentToFlag(null)}
                className="text-neutral-500 hover:text-neutral-850 px-4 py-2 text-xs font-bold uppercase transition"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={!flagReasonText || isFlagging}
                onClick={submitCommentFlag}
                className={`px-4 py-2 text-xs font-bold uppercase text-white rounded-lg transition ${
                  !flagReasonText ? "bg-neutral-350 cursor-not-allowed" : "bg-red-600 hover:bg-red-700"
                }`}
              >
                {isFlagging ? "Submitting..." : "Submit Report"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: AUTHENTIC ROLE LOGIN DEMO MODAL */}
      {showLoginModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-neutral-950/70 backdrop-blur-xs transition-opacity" onClick={() => {
            setShowLoginModal(false);
            setAuthMode("login");
            setLoginError("");
          }} />
          
          <div className="relative bg-white rounded-2xl max-w-md w-full p-6 sm:p-8 border border-neutral-200 shadow-2xl animate-scale-up space-y-6 z-10 text-left">
            <div className="flex items-center justify-between border-b border-neutral-100 pb-3">
              <div className="flex items-center gap-2">
                <ShieldAlert className="h-5 w-5 text-[#ff5f00] animate-pulse" />
                <h3 className="font-display font-black text-xl text-neutral-900 text-left">
                  {authMode === "login" ? "Secured Advisory System Auth" : "Restore Authority Access"}
                </h3>
              </div>
              <button 
                onClick={() => {
                  setShowLoginModal(false);
                  setAuthMode("login");
                  setLoginError("");
                }}
                className="text-neutral-400 hover:text-neutral-900 bg-neutral-100 hover:bg-neutral-200 p-1 rounded-full text-xs"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {loginError && (
              <div className="bg-red-50 border border-red-200 text-red-700 p-3.5 rounded-lg text-xs font-semibold leading-relaxed flex gap-2">
                <AlertCircle className="h-4 w-4 text-red-500 shrink-0" />
                {loginError}
              </div>
            )}

            {authMode === "login" ? (
              <form onSubmit={handleLogin} className="space-y-4 text-left">
                <div>
                  <label className="block text-xs font-bold text-neutral-600 uppercase tracking-wider mb-2.5">
                    Enter Registered Wildlife Authority Email *
                  </label>
                  <input 
                    type="email" 
                    required
                    placeholder="e.g. shrawaneffects@gmail.com"
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    className="w-full bg-[#fcfcfb] border border-[#cccccc] focus:border-[#ff5f00] rounded-lg py-2.5 px-3 focus:outline-hidden text-sm font-semibold"
                  />
                </div>

                <div>
                  <div className="flex justify-between items-center mb-2.5">
                    <label className="block text-xs font-bold text-neutral-600 uppercase tracking-wider">
                      Password *
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        setAuthMode("restore");
                        setRestoreEmail(loginEmail);
                        setLoginError("");
                      }}
                      className="text-xs font-bold text-[#ff5f00] hover:text-[#e05400] transition-colors cursor-pointer"
                    >
                      Forgot password?
                    </button>
                  </div>
                  <div className="relative">
                    <input 
                      type="password" 
                      required
                      placeholder="Enter security password"
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      className="w-full bg-[#fcfcfb] border border-[#cccccc] focus:border-[#ff5f00] rounded-lg py-2.5 px-3 focus:outline-hidden text-sm font-semibold pr-10"
                    />
                    <Lock className="absolute right-3.5 top-3 h-4.5 w-4.5 text-neutral-450 pointer-events-none" />
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    className="w-full bg-[#ff5f00] hover:bg-[#e05400] border border-[#ff5f00] hover:border-[#e05400] text-white font-bold text-xs uppercase tracking-wider py-3 px-6 rounded-lg select-none transition-all cursor-pointer shadow-xs"
                  >
                    Confirm Authority & Authenticate
                  </button>
                </div>
              </form>
            ) : (
              <form onSubmit={handleRestorePassword} className="space-y-4 text-left">
                <div className="bg-blue-50 border border-blue-200 text-blue-850 p-3.5 rounded-lg text-xs leading-relaxed flex flex-col gap-1.5 font-medium">
                  <div className="flex items-center gap-1.5 font-bold text-blue-900">
                    <Smartphone className="h-4.5 w-4.5 text-blue-600 shrink-0" />
                    Two-Factor Authenticator Recovery
                  </div>
                  <span>
                    To restore authority access, confirm your email ID and input the 6-digit code linked to your authenticator app (seeded test accounts use verification code <span className="font-bold underline">123456</span>).
                  </span>
                </div>

                <div>
                  <label className="block text-xs font-bold text-neutral-600 uppercase tracking-wider mb-2.5">
                    Registered Email Address *
                  </label>
                  <input 
                    type="email" 
                    required
                    placeholder="e.g. shrawaneffects@gmail.com"
                    value={restoreEmail}
                    onChange={(e) => setRestoreEmail(e.target.value)}
                    className="w-full bg-[#fcfcfb] border border-[#cccccc] focus:border-[#ff5f00] rounded-lg py-2.5 px-3 focus:outline-hidden text-sm font-semibold"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-neutral-600 uppercase tracking-wider mb-2.5">
                    Authenticator 6-Digit Code *
                  </label>
                  <input 
                    type="text" 
                    required
                    maxLength={6}
                    placeholder="e.g. 123456"
                    value={restoreCode}
                    onChange={(e) => setRestoreCode(e.target.value.replace(/\D/g, ""))}
                    className="w-full bg-[#fcfcfb] border border-[#cccccc] focus:border-[#ff5f00] rounded-lg py-2.5 px-3 focus:outline-hidden text-sm font-mono font-bold tracking-widest text-center"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-neutral-600 uppercase tracking-wider mb-2.5">
                    Configure New Password *
                  </label>
                  <div className="relative">
                    <input 
                      type="password" 
                      required
                      placeholder="Establish a secure password"
                      value={restoreNewPassword}
                      onChange={(e) => setRestoreNewPassword(e.target.value)}
                      className="w-full bg-[#fcfcfb] border border-[#cccccc] focus:border-[#ff5f00] rounded-lg py-2.5 px-3 focus:outline-hidden text-sm font-semibold pr-10"
                    />
                    <Lock className="absolute right-3.5 top-3 h-4.5 w-4.5 text-neutral-450 pointer-events-none" />
                  </div>
                </div>

                <div className="pt-2 flex flex-col gap-3">
                  <button
                    type="submit"
                    className="w-full bg-[#ff5f00] hover:bg-[#e05400] border border-[#ff5f00] hover:border-[#e05400] text-white font-bold text-xs uppercase tracking-wider py-3 px-6 rounded-lg select-none transition-all cursor-pointer shadow-xs"
                  >
                    Restore Authority Access
                  </button>
                  
                  <button
                    type="button"
                    onClick={() => {
                      setAuthMode("login");
                      setLoginError("");
                    }}
                    className="w-full text-center text-xs font-bold text-neutral-500 hover:text-neutral-800 tracking-wider uppercase transition-colors py-1 cursor-pointer"
                  >
                    Back to Normal Sign-in
                  </button>
                </div>
              </form>
            )}

            {/* QUICK TESTING ACCESS CODES (Extremely helpful for role based evaluation) */}
            <div className="bg-neutral-50 rounded-xl p-4 border border-neutral-200/80">
              <span className="block text-[10px] uppercase font-black tracking-wider text-neutral-400 mb-2">
                Authority Testing Accounts
              </span>
              <div className="space-y-2 text-xs">
                <button 
                  onClick={() => {
                    if (authMode === "login") {
                      setLoginEmail("shrawaneffects@gmail.com");
                      setLoginPassword("admin123");
                      setTimeout(() => { triggerToast("Click 'Confirm Authority' button to log in") }, 50);
                    } else {
                      setRestoreEmail("shrawaneffects@gmail.com");
                      setRestoreCode("123456");
                      setTimeout(() => { triggerToast("Loaded Admin recovery info. Code is 123456") }, 50);
                    }
                  }}
                  className="w-full text-left bg-white border border-neutral-200 hover:border-[#ff9f66] transition-colors p-2.5 rounded-lg flex items-center justify-between cursor-pointer"
                >
                  <div className="text-left">
                    <span className="block font-bold text-neutral-900 text-xs">shrawaneffects@gmail.com</span>
                    <span className="block text-[9px] text-[#ff5f00] font-bold uppercase tracking-wider">
                      Role: Admin (Pass: admin123 | MFA: 123456)
                    </span>
                  </div>
                  <Check className="h-4 w-4 text-neutral-300" />
                </button>

                <button 
                  onClick={() => {
                    if (authMode === "login") {
                      setLoginEmail("flora.fauna@example.com");
                      setLoginPassword("author123");
                      setTimeout(() => { triggerToast("Click 'Confirm Authority' button to log in") }, 50);
                    } else {
                      setRestoreEmail("flora.fauna@example.com");
                      setRestoreCode("123456");
                      setTimeout(() => { triggerToast("Loaded Author recovery info. Code is 123456") }, 50);
                    }
                  }}
                  className="w-full text-left bg-white border border-neutral-200 hover:border-[#ff9f66] transition-colors p-2.5 rounded-lg flex items-center justify-between cursor-pointer"
                >
                  <div className="text-left">
                    <span className="block font-bold text-neutral-900 text-xs">flora.fauna@example.com</span>
                    <span className="block text-[9px] text-green-600 font-bold uppercase tracking-wider">
                      Role: Author (Pass: author123 | MFA: 123456)
                    </span>
                  </div>
                  <Check className="h-4 w-4 text-neutral-300" />
                </button>

                <button 
                  onClick={() => {
                    if (authMode === "login") {
                      setLoginEmail("audrey@example.com");
                      setLoginPassword("reader123");
                      setTimeout(() => { triggerToast("Click 'Confirm Authority' button to log in") }, 50);
                    } else {
                      setRestoreEmail("audrey@example.com");
                      setRestoreCode("123456");
                      setTimeout(() => { triggerToast("Loaded Reader recovery info. Code is 123456") }, 50);
                    }
                  }}
                  className="w-full text-left bg-white border border-neutral-200 hover:border-[#ff9f66] transition-colors p-2.5 rounded-lg flex items-center justify-between cursor-pointer"
                >
                  <div className="text-left">
                    <span className="block font-bold text-neutral-900 text-xs">audrey@example.com</span>
                    <span className="block text-[9px] text-blue-600 font-bold uppercase tracking-wider">
                      Role: Reader (Pass: reader123 | MFA: 123456)
                    </span>
                  </div>
                  <Check className="h-4 w-4 text-neutral-300" />
                </button>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* MODAL: POST CREATOR OR EDITING WITH SEO PARAMETERS */}
      {showPostModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-neutral-950/70 backdrop-blur-xs transition-opacity" onClick={() => setShowPostModal(false)} />
          
          <div className="relative bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 border border-neutral-200 shadow-2xl animate-scale-up space-y-6 z-10 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-neutral-100 pb-3">
              <div>
                <h3 className="font-display font-black text-xl text-neutral-950 text-left leading-none">
                  {isEditing ? "Modify Conservation Article" : "Publish new conservation article"}
                </h3>
                <span className="text-[10px] uppercase tracking-wider font-extrabold text-neutral-400 mt-1 block">
                  Logged in as: {activeUser?.username} ({activeUser?.role})
                </span>
              </div>
              <button 
                onClick={() => setShowPostModal(false)}
                className="text-neutral-400 hover:text-neutral-950 bg-neutral-100 p-1 rounded-full text-xs"
              >
                <X className="h-4.5 w-4.5" />
              </button>
            </div>

            {postFormError && (
              <div className="bg-red-50 border border-red-200 text-red-700 p-3.5 rounded-lg text-xs font-semibold flex items-center gap-2">
                <AlertCircle className="h-4 w-4 text-red-500 shrink-0" />
                {postFormError}
              </div>
            )}

            <form onSubmit={handleSavePost} className="space-y-4 text-left font-medium text-neutral-700 text-xs">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-neutral-500 font-bold mb-1 uppercase tracking-wide">Article Display Title *</label>
                  <input 
                    type="text" 
                    required
                    placeholder="e.g. Protecting Great Canopy Coral Paths"
                    value={postForm.title}
                    onChange={(e) => handleTitleChangeForSlug(e.target.value)}
                    className="w-full bg-[#fdfdfb] border border-neutral-300 rounded-lg py-2 px-3 focus:outline-hidden focus:border-[#ff5f00] text-sm"
                  />
                </div>
                
                {/* 1. Custom URL Slug field */}
                <div>
                  <label className="block text-neutral-500 font-bold mb-1 uppercase tracking-wide">Custom URL Slug *</label>
                  <input 
                    type="text" 
                    required
                    placeholder="protecting-great-canopy-coral-paths"
                    value={postForm.slug}
                    onChange={(e) => setPostForm({ ...postForm, slug: e.target.value })}
                    className="w-full bg-neutral-50 border border-neutral-300 rounded-lg py-2 px-3 focus:outline-hidden focus:border-[#ff5f00] text-sm font-mono text-[#ff8c00] font-black"
                  />
                </div>
              </div>

              {/* Cover Photo */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-neutral-500 font-bold mb-1 uppercase tracking-wide">Category Tab classification</label>
                  <select
                    value={postForm.category}
                    onChange={(e) => setPostForm({ ...postForm, category: e.target.value })}
                    className="w-full bg-[#fdfdfb] border border-neutral-300 rounded-lg py-2 px-3 focus:outline-hidden focus:border-[#ff5f00] text-sm"
                  >
                    {categories.length > 0 ? (
                      categories.map(c => (
                        <option key={c.id} value={c.name}>{c.name}</option>
                      ))
                    ) : (
                      <>
                        <option value="Species">Species</option>
                        <option value="Technology">Technology</option>
                        <option value="Data">Data</option>
                        <option value="Education">Education</option>
                      </>
                    )}
                  </select>
                </div>
                <div>
                  <label className="block text-neutral-500 font-bold mb-1 uppercase tracking-wider">Cover Image URL link</label>
                  <div className="flex gap-2">
                    <input 
                      type="url" 
                      placeholder="https://images.unsplash.com/photo-..."
                      value={postForm.coverImage}
                      onChange={(e) => setPostForm({ ...postForm, coverImage: e.target.value })}
                      className="flex-1 bg-[#fdfdfb] border border-neutral-300 rounded-lg py-2 px-3 focus:outline-hidden focus:border-[#ff5f00] text-xs truncate"
                    />
                    <label className="relative flex items-center justify-center py-2 px-4 bg-[#ff5f00] hover:bg-[#ff8c00] text-white rounded-lg text-xs font-bold cursor-pointer transition shrink-0 select-none">
                      <span>Upload 📁</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={async (e) => {
                          if (e.target.files && e.target.files[0]) {
                            const file = e.target.files[0];
                            const formData = new FormData();
                            formData.append("file", file);
                            try {
                              triggerToast("Uploading cover image...");
                              const headers = {} as any;
                              if (activeUser) {
                                headers["x-user-id"] = activeUser.id;
                              }
                              const res = await fetch("/api/upload", {
                                method: "POST",
                                headers,
                                body: formData
                              });
                              if (res.ok) {
                                const data = await res.json();
                                setPostForm((prev) => ({ ...prev, coverImage: data.url }));
                                triggerToast("Cover image successfully uploaded and populated!");
                                fetchMedia(); // Refresh background media list
                              } else {
                                const err = await res.json();
                                triggerToast(`Upload failed: ${err.error || "Unknown error"}`);
                              }
                            } catch (err: any) {
                              triggerToast(`Upload error: ${err.message}`);
                            }
                          }
                        }}
                      />
                    </label>
                  </div>
                </div>
                <div>
                  <label className="block text-neutral-500 font-bold mb-1 uppercase tracking-wider text-brand-orange">Cover Image Alt Text *</label>
                  <input 
                    type="text" 
                    required
                    placeholder="Describe image for accessibility (screenreaders)..."
                    value={postForm.coverAlt}
                    onChange={(e) => setPostForm({ ...postForm, coverAlt: e.target.value })}
                    className={`w-full bg-[#fdfdfb] border rounded-lg py-2 px-3 focus:outline-hidden text-sm ${
                      !postForm.coverAlt ? "border-red-350 focus:border-red-500 bg-red-50/10" : "border-neutral-300 focus:border-[#ff5f00]"
                    }`}
                  />
                </div>
              </div>

              <div>
                <label className="block text-neutral-500 font-bold mb-1 uppercase tracking-wider">Short Abstract / Excerpt</label>
                <input 
                  type="text" 
                  placeholder="Enter a brief, eye-catching summary of this research findings"
                  value={postForm.excerpt}
                  onChange={(e) => setPostForm({ ...postForm, excerpt: e.target.value })}
                  className="w-full bg-[#fdfdfb] border border-neutral-300 rounded-lg py-2 px-3 focus:outline-hidden focus:border-[#ff5f00] text-sm"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5 flex-wrap gap-2">
                  <label className="block text-neutral-500 font-bold uppercase tracking-wider">Publication Body Content (HTML syntax supported) *</label>
                  <div className="flex bg-neutral-100 rounded-lg p-0.5 text-[10px] font-bold">
                    <button
                      type="button"
                      onClick={() => setPostEditorTab("write")}
                      className={`px-3 py-1 rounded-md transition-all cursor-pointer ${postEditorTab === "write" ? "bg-white text-[#ff5f00] shadow-xs" : "text-neutral-500 hover:text-neutral-800"}`}
                    >
                      Write HTML
                    </button>
                    <button
                      type="button"
                      onClick={() => setPostEditorTab("preview")}
                      className={`px-3 py-1 rounded-md transition-all cursor-pointer ${postEditorTab === "preview" ? "bg-white text-[#ff5f00] shadow-xs" : "text-neutral-500 hover:text-neutral-800"}`}
                    >
                      Live Preview
                    </button>
                  </div>
                </div>

                {postEditorTab === "write" ? (
                  <div className="space-y-1.5">
                    {/* Rich editor helper toolbar button band */}
                    <div className="flex flex-wrap gap-1 bg-neutral-50 border border-neutral-300 rounded-lg p-1.5 text-[10px] font-bold text-neutral-800">
                      <button
                        type="button"
                        onClick={() => insertTextAtCursor(postContentRef, "<b>", "</b>", (v) => setPostForm({ ...postForm, content: v }), postForm.content)}
                        className="py-1 px-2 border border-neutral-200 bg-white rounded-md hover:bg-neutral-150 transition-colors"
                        title="Bold tag"
                      >
                        <b>B</b>
                      </button>
                      <button
                        type="button"
                        onClick={() => insertTextAtCursor(postContentRef, "<i>", "</i>", (v) => setPostForm({ ...postForm, content: v }), postForm.content)}
                        className="py-1 px-2 border border-neutral-200 bg-white rounded-md hover:bg-neutral-150 transition-colors"
                        title="Italic tag"
                      >
                        <i>I</i>
                      </button>
                      <button
                        type="button"
                        onClick={() => insertTextAtCursor(postContentRef, "<h2>", "</h2>", (v) => setPostForm({ ...postForm, content: v }), postForm.content)}
                        className="py-1 px-1.5 border border-neutral-200 bg-white rounded-md hover:bg-neutral-150 transition-colors font-display"
                        title="Heading 2 tag"
                      >
                        H2
                      </button>
                      <button
                        type="button"
                        onClick={() => insertTextAtCursor(postContentRef, "<h3>", "</h3>", (v) => setPostForm({ ...postForm, content: v }), postForm.content)}
                        className="py-1 px-1.5 border border-neutral-200 bg-white rounded-md hover:bg-neutral-150 transition-colors font-display"
                        title="Heading 3 tag"
                      >
                        H3
                      </button>
                      <button
                        type="button"
                        onClick={() => insertTextAtCursor(postContentRef, "<p>", "</p>", (v) => setPostForm({ ...postForm, content: v }), postForm.content)}
                        className="py-1 px-1.5 border border-neutral-200 bg-white rounded-md hover:bg-neutral-150 transition-colors font-mono"
                        title="Paragraph Tag"
                      >
                        P
                      </button>
                      <button
                        type="button"
                        onClick={() => insertTextAtCursor(postContentRef, "<blockquote>", "</blockquote>", (v) => setPostForm({ ...postForm, content: v }), postForm.content)}
                        className="py-1 px-1.5 border border-neutral-200 bg-white rounded-md hover:bg-[#eaeae2] active:bg-[#dfdfd8] transition-colors"
                        title="Blockquote Quote"
                      >
                        Quote
                      </button>
                      <button
                        type="button"
                        onClick={() => insertTextAtCursor(postContentRef, "<ul>\n  <li>", "</li>\n</ul>", (v) => setPostForm({ ...postForm, content: v }), postForm.content)}
                        className="py-1 px-1.5 border border-neutral-200 bg-white rounded-md hover:bg-[#eaeae2] active:bg-[#dfdfd8] transition-colors"
                        title="Unordered list"
                      >
                        List
                      </button>
                      <span className="text-neutral-400 self-center select-none font-normal text-[8px] pl-1">
                        💡 select text and click to wrap
                      </span>
                    </div>
                    
                    <textarea 
                      ref={postContentRef}
                      rows={7}
                      required
                      placeholder="<p>Enter detailed paragraphs, headers <h2>, and lists for ecological peer review...</p>"
                      value={postForm.content}
                      onChange={(e) => setPostForm({ ...postForm, content: e.target.value })}
                      className="w-full bg-[#fdfdfb] border border-neutral-300 rounded-lg py-2 px-3 focus:outline-hidden focus:border-[#ff5f00] text-sm font-mono text-neutral-700 min-h-[140px]"
                    />
                  </div>
                ) : (
                  <div className="border border-neutral-300 rounded-lg p-4 min-h-[195px] max-h-[300px] overflow-y-auto bg-neutral-50 shadow-inner">
                    {postForm.content ? (
                      <div 
                        className="font-sans text-neutral-800 text-xs leading-relaxed space-y-2 prose dark:prose-invert prose-xs text-left"
                        dangerouslySetInnerHTML={{ __html: postForm.content }}
                      />
                    ) : (
                      <p className="text-neutral-400 italic text-left">No content drafted. Use the editor tab to begin writing.</p>
                    )}
                  </div>
                )}
              </div>

              {/* SEO OPTIMIZATION SECTION BOX */}
              <div className="bg-neutral-900 rounded-xl p-5 border border-neutral-800 text-white space-y-3.5">
                <div className="flex items-center gap-1.5 border-b border-neutral-850 pb-2">
                  <Sliders className="h-4 w-4 text-brand-orange" />
                  <span className="font-display font-black text-[#ffd400] text-xs uppercase tracking-wider">
                    SEO Metatags Calibration Panel
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* 2. Custom Meta Title field */}
                  <div>
                    <label className="block text-neutral-400 font-bold mb-1 text-[10px] uppercase tracking-wider">Custom Meta Title</label>
                    <input 
                      type="text" 
                      placeholder="Custom page title seen on search indexes"
                      value={postForm.metaTitle}
                      onChange={(e) => setPostForm({ ...postForm, metaTitle: e.target.value })}
                      className="w-full bg-neutral-850 border border-neutral-700 text-white rounded-lg py-1.5 px-3 focus:outline-hidden focus:border-brand-orange text-xs font-semibold"
                    />
                  </div>

                  {/* 3. Custom Meta Description field */}
                  <div>
                    <label className="block text-neutral-400 font-bold mb-1 text-[10px] uppercase tracking-wider">Custom Meta Description</label>
                    <input 
                      type="text" 
                      placeholder="Short summary (160 characters max)"
                      value={postForm.metaDescription}
                      onChange={(e) => setPostForm({ ...postForm, metaDescription: e.target.value })}
                      className="w-full bg-neutral-850 border border-neutral-700 text-white rounded-lg py-1.5 px-3 focus:outline-hidden focus:border-brand-orange text-xs font-semibold"
                    />
                  </div>
                </div>

                <div className="pt-2">
                  <RealTimeSEOChecklist 
                    score={calculatePostSEO(postForm, {
                      incomingCount: editPostId ? (siteLinkAnalysis[editPostId]?.incomingCount || 0) : 0,
                      outgoingCount: (typeof parseLinksFromHtml === 'function') ? parseLinksFromHtml(postForm.content).length : 0,
                      isOrphan: editPostId ? (siteLinkAnalysis[editPostId]?.isOrphan ?? true) : true
                    }).score} 
                    items={calculatePostSEO(postForm, {
                      incomingCount: editPostId ? (siteLinkAnalysis[editPostId]?.incomingCount || 0) : 0,
                      outgoingCount: (typeof parseLinksFromHtml === 'function') ? parseLinksFromHtml(postForm.content).length : 0,
                      isOrphan: editPostId ? (siteLinkAnalysis[editPostId]?.isOrphan ?? true) : true
                    }).items} 
                    compact={true} 
                  />
                </div>
              </div>

              {/* Settings checklist */}
              <div className="flex items-center justify-between pt-1 border-t border-neutral-100 flex-wrap gap-2">
                <label className="inline-flex items-center gap-2 text-xs font-bold text-neutral-700 uppercase tracking-wide cursor-pointer">
                  <input 
                    type="checkbox" 
                    checked={postForm.published}
                    onChange={(e) => setPostForm({ ...postForm, published: e.target.checked })}
                    className="rounded text-brand-orange focus:ring-brand-orange border-neutral-350 cursor-pointer h-4 w-4"
                  />
                  Publish Article Immediately (Uncheck to save as draft)
                </label>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setShowPostModal(false)}
                    className="bg-neutral-100 text-neutral-700 hover:bg-neutral-200 font-bold text-xs uppercase tracking-wider py-2 px-4 rounded-lg cursor-pointer"
                  >
                    Discard Changes
                  </button>
                  <button
                    type="submit"
                    className="bg-[#ff5f00] border border-[#ff5f00] hover:bg-brand-orange text-white font-bold text-xs uppercase tracking-wider py-2 px-5 rounded-lg transform active:scale-95 transition-all"
                  >
                    Commit Research Press
                  </button>
                </div>
              </div>

            </form>

          </div>
        </div>
      )}

      {/* 2. PROJECT SAVING / MODIFICATION FORM INTERACTIVE DIALOG MODAL */}
      {showProjectModal && (
        <div className="fixed inset-0 z-55 bg-neutral-950/80 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto animate-fade-in font-sans">
          <div className="bg-white dark:bg-[#1a1b18] w-full max-w-2xl rounded-2xl border border-neutral-200 dark:border-neutral-800/80 shadow-2xl p-6 sm:p-8 space-y-5 animate-slide-up relative">
            <div className="flex items-center justify-between border-b border-neutral-100 dark:border-neutral-850 pb-3.5">
              <div>
                <span className="text-[10px] bg-[#ff5f00]/10 text-[#ff5f00] font-black uppercase py-0.5 px-2.5 rounded-full tracking-widest inline-block">
                  Registry Record Workspace — {isEditingProject ? "Edit mode" : "Creation mode"}
                </span>
                <h2 className="font-display font-black text-xl text-neutral-900 dark:text-white tracking-tight mt-1">
                  {isEditingProject ? "Refine Conservation Registry" : "Register New Conservation Program"}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setShowProjectModal(false)}
                className="text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-200 p-1.5 hover:bg-neutral-100 dark:hover:bg-neutral-850 rounded-full transition-colors cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {projectFormError && (
              <div className="bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900 text-red-700 dark:text-red-400 p-3.5 rounded-xl text-xs font-semibold">
                ⚠️ {projectFormError}
              </div>
            )}

            <form onSubmit={handleSaveProject} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-neutral-500 dark:text-neutral-400 font-bold mb-1 uppercase tracking-wider text-[10px]">Project Registry Title *</label>
                  <input 
                    type="text" 
                    required
                    placeholder="e.g. Serengeti Forest Corridor"
                    value={projectForm.title}
                    onChange={(e) => setProjectForm({ ...projectForm, title: e.target.value })}
                    className="w-full bg-[#fdfdfb] dark:bg-[#232521] border border-neutral-300 dark:border-neutral-700 rounded-lg py-2 px-3 text-sm focus:outline-hidden focus:border-[#ff5f00] dark:text-neutral-200 font-sans"
                  />
                </div>

                <div>
                  <label className="block text-neutral-500 dark:text-neutral-400 font-bold mb-1 uppercase tracking-wider text-[10px]">Primary Category Group</label>
                  <select
                    value={projectForm.category}
                    onChange={(e) => setProjectForm({ ...projectForm, category: e.target.value })}
                    className="w-full bg-[#fdfdfb] dark:bg-[#232521] border border-neutral-300 dark:border-neutral-700 rounded-lg py-2 px-3 text-sm focus:outline-hidden focus:border-[#ff5f00] dark:text-neutral-200"
                  >
                    {categories.length > 0 ? (
                      categories.map(c => (
                        <option key={c.id} value={c.name}>{c.name}</option>
                      ))
                    ) : (
                      <>
                        <option value="Conservation">Conservation</option>
                        <option value="Habitat Restoration">Habitat Restoration</option>
                        <option value="Wildlife Telemetry">Wildlife Telemetry</option>
                        <option value="Climate Policy">Climate Policy</option>
                        <option value="Species">Species</option>
                      </>
                    )}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-neutral-500 dark:text-neutral-400 font-bold mb-1 uppercase tracking-wider text-[10px]">Illustration / Cover Image URL link</label>
                  <div className="flex gap-2">
                    <input 
                      type="url" 
                      placeholder="https://images.unsplash.com/photo-..."
                      value={projectForm.image}
                      onChange={(e) => setProjectForm({ ...projectForm, image: e.target.value })}
                      className="flex-1 bg-[#fdfdfb] dark:bg-[#232521] border border-neutral-300 dark:border-neutral-700 rounded-lg py-2 px-3 text-xs focus:outline-hidden focus:border-[#ff5f00] dark:text-neutral-200 truncate"
                    />
                    <label className="relative flex items-center justify-center py-2 px-4 bg-[#ff5f00] hover:bg-[#ff8c00] text-white rounded-lg text-xs font-bold cursor-pointer transition shrink-0 select-none">
                      <span>Upload 📁</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={async (e) => {
                          if (e.target.files && e.target.files[0]) {
                            const file = e.target.files[0];
                            const formData = new FormData();
                            formData.append("file", file);
                            try {
                              triggerToast("Uploading project image...");
                              const headers = {} as any;
                              if (activeUser) {
                                headers["x-user-id"] = activeUser.id;
                              }
                              const res = await fetch("/api/upload", {
                                method: "POST",
                                headers,
                                body: formData
                              });
                              if (res.ok) {
                                const data = await res.json();
                                setProjectForm((prev) => ({ ...prev, image: data.url }));
                                triggerToast("Project image successfully uploaded and populated!");
                                fetchMedia(); // Refresh background media list
                              } else {
                                const err = await res.json();
                                triggerToast(`Upload failed: ${err.error || "Unknown error"}`);
                              }
                            } catch (err: any) {
                              triggerToast(`Upload error: ${err.message}`);
                            }
                          }
                        }}
                      />
                    </label>
                  </div>
                </div>
                <div>
                  <label className="block text-neutral-500 dark:text-neutral-450 font-bold mb-1 uppercase tracking-wider text-[10px] text-brand-orange">Project Showcase Alt Text *</label>
                  <input 
                    type="text" 
                    required
                    placeholder="Accessibility tag describing this illustration..."
                    value={projectForm.imageAlt}
                    onChange={(e) => setProjectForm({ ...projectForm, imageAlt: e.target.value })}
                    className={`w-full bg-[#fdfdfb] dark:bg-[#232521] border rounded-lg py-2 px-3 text-sm focus:outline-hidden dark:text-neutral-200 ${
                      !projectForm.imageAlt ? "border-red-350 focus:border-red-500 dark:border-red-500 bg-red-50/15" : "border-neutral-300 dark:border-neutral-700 focus:border-[#ff5f00]"
                    }`}
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5 flex-wrap gap-2">
                  <label className="block text-neutral-500 dark:text-neutral-400 font-bold uppercase tracking-wider text-[10px]">Description Scope & Outcomes (HTML support) *</label>
                  <div className="flex bg-neutral-100 dark:bg-neutral-800 rounded-lg p-0.5 text-[10px] font-bold">
                    <button
                      type="button"
                      onClick={() => setProjectEditorTab("write")}
                      className={`px-3 py-1 rounded-md transition-all cursor-pointer ${projectEditorTab === "write" ? "bg-white dark:bg-[#1a1b18] text-[#ff5f00] dark:text-[#ff5f00] shadow-xs" : "text-neutral-500 hover:text-neutral-850"}`}
                    >
                      Write HTML
                    </button>
                    <button
                      type="button"
                      onClick={() => setProjectEditorTab("preview")}
                      className={`px-3 py-1 rounded-md transition-all cursor-pointer ${projectEditorTab === "preview" ? "bg-white dark:bg-[#1a1b18] text-[#ff5f00] dark:text-[#ff5f00] shadow-xs" : "text-neutral-500 hover:text-neutral-850"}`}
                    >
                      Preview HTML
                    </button>
                  </div>
                </div>

                {projectEditorTab === "write" ? (
                  <div className="space-y-1.5">
                    {/* Rich HTML Wrapping Toolbar */}
                    <div className="flex flex-wrap gap-1 bg-neutral-50 dark:bg-[#232521] border border-neutral-300 dark:border-neutral-700 rounded-lg p-1.5 text-[10px] font-bold text-neutral-800 dark:text-neutral-200">
                      <button
                        type="button"
                        onClick={() => insertTextAtCursor(projectDescRef, "<b>", "</b>", (v) => setProjectForm({ ...projectForm, description: v }), projectForm.description)}
                        className="py-1 px-2 border border-neutral-200 bg-white dark:bg-[#1a1b18] rounded hover:bg-neutral-100 cursor-pointer"
                        title="Wrap Bold"
                      >
                        <b>B</b>
                      </button>
                      <button
                        type="button"
                        onClick={() => insertTextAtCursor(projectDescRef, "<i>", "</i>", (v) => setProjectForm({ ...projectForm, description: v }), projectForm.description)}
                        className="py-1 px-2 border border-neutral-200 bg-white dark:bg-[#1a1b18] rounded hover:bg-neutral-100 cursor-pointer"
                        title="Wrap Italic"
                      >
                        <i>I</i>
                      </button>
                      <button
                        type="button"
                        onClick={() => insertTextAtCursor(projectDescRef, "<h3>", "</h3>", (v) => setProjectForm({ ...projectForm, description: v }), projectForm.description)}
                        className="py-1 px-1.5 border border-neutral-200 bg-white dark:bg-[#1a1b18] rounded hover:bg-neutral-100 cursor-pointer"
                        title="Wrap H3"
                      >
                        H3
                      </button>
                      <button
                        type="button"
                        onClick={() => insertTextAtCursor(projectDescRef, "<p>", "</p>", (v) => setProjectForm({ ...projectForm, description: v }), projectForm.description)}
                        className="py-1 px-1.5 border border-neutral-200 bg-white dark:bg-[#1a1b18] rounded hover:bg-neutral-100 cursor-pointer"
                        title="Wrap P"
                      >
                        P
                      </button>
                      <button
                        type="button"
                        onClick={() => insertTextAtCursor(projectDescRef, "<ul>\n  <li>", "</li>\n</ul>", (v) => setProjectForm({ ...projectForm, description: v }), projectForm.description)}
                        className="py-1 px-1.5 border border-neutral-200 bg-white dark:bg-[#1a1b18] rounded hover:bg-neutral-150 cursor-pointer"
                        title="Wrap List"
                      >
                        List
                      </button>
                    </div>

                    <textarea
                      ref={projectDescRef}
                      rows={5}
                      required
                      placeholder="Enter detailed HTML description about project goals, carbon credit generation and biodiversity footprint indices..."
                      value={projectForm.description}
                      onChange={(e) => setProjectForm({ ...projectForm, description: e.target.value })}
                      className="w-full bg-[#fdfdfb] dark:bg-[#232521] border border-neutral-300 dark:border-neutral-700 rounded-lg py-2 px-3 text-xs font-mono text-neutral-700 dark:text-neutral-250 focus:outline-hidden focus:border-[#ff5f00] min-h-[120px]"
                    />
                  </div>
                ) : (
                  <div className="border border-neutral-300 dark:border-neutral-700 rounded-lg p-4 min-h-[175px] max-h-[250px] overflow-y-auto bg-neutral-50 dark:bg-neutral-900 shadow-inner">
                    {projectForm.description ? (
                      <div 
                        className="font-sans text-neutral-800 dark:text-neutral-200 text-xs leading-relaxed space-y-2 prose dark:prose-invert prose-xs text-left"
                        dangerouslySetInnerHTML={{ __html: projectForm.description }}
                      />
                    ) : (
                      <p className="text-neutral-400 italic text-left">No description drafted. Use the editor tab to begin writing.</p>
                    )}
                  </div>
                )}
              </div>

              <div className="pt-2">
                <RealTimeSEOChecklist 
                  score={calculateProjectSEO(projectForm, {
                    incomingCount: editProjectId ? (siteLinkAnalysis[editProjectId]?.incomingCount || 0) : 0,
                    outgoingCount: (typeof parseLinksFromHtml === 'function') ? parseLinksFromHtml(projectForm.description || "").length : 0,
                    isOrphan: editProjectId ? (siteLinkAnalysis[editProjectId]?.isOrphan ?? true) : true
                  }).score} 
                  items={calculateProjectSEO(projectForm, {
                    incomingCount: editProjectId ? (siteLinkAnalysis[editProjectId]?.incomingCount || 0) : 0,
                    outgoingCount: (typeof parseLinksFromHtml === 'function') ? parseLinksFromHtml(projectForm.description || "").length : 0,
                    isOrphan: editProjectId ? (siteLinkAnalysis[editProjectId]?.isOrphan ?? true) : true
                  }).items} 
                  title="Project SEO Indicator Checklist"
                  compact={true} 
                />
              </div>

              <div className="flex gap-2 pt-2 border-t border-neutral-150 dark:border-neutral-800 justify-end">
                <button
                  type="button"
                  onClick={() => setShowProjectModal(false)}
                  className="bg-neutral-100 hover:bg-neutral-200 dark:bg-neutral-850 dark:hover:bg-neutral-800 text-neutral-700 dark:text-neutral-300 font-bold text-xs uppercase tracking-wider py-2 px-4 rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-[#ff5f00] border border-[#ff5f00] hover:bg-brand-orange text-white font-bold text-xs uppercase tracking-wider py-2 px-5 rounded-lg transform active:scale-95 transition-all cursor-pointer"
                >
                  {isEditingProject ? "Commit Project Update" : "Register Project Record"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}



      {/* FLOATING ADMIN STATUS & SOCIALS POPUP */}
      <div className="fixed bottom-6 right-6 z-45 flex flex-col items-end">
        {!showAdminStatusPopup ? (
          /* Collapsed Pill */
          <button
            onClick={() => setShowAdminStatusPopup(true)}
            className="flex items-center gap-2.5 bg-neutral-900 border border-neutral-850 dark:bg-[#1a1b18] dark:border-neutral-750 p-3 pr-4 rounded-full shadow-2xl text-white hover:border-[#ff5f00] dark:hover:border-[#ff5f00] hover:scale-105 active:scale-95 transition-all duration-300 cursor-pointer select-none"
          >
            <span className={`inline-block w-3 h-3 rounded-full ${
              adminAvailability === "Online" ? "bg-emerald-500 animate-pulse" :
              adminAvailability === "Busy" ? "bg-amber-500" :
              adminAvailability === "Away" ? "bg-red-500" : "bg-neutral-500"
            }`} />
            <span className="font-display font-black text-xs uppercase tracking-wider">
              Admin Status: {adminAvailability}
            </span>
          </button>
        ) : (
          /* Expanded Card */
          <div className="bg-white dark:bg-[#151614] border-2 border-[#ff5f00] rounded-3xl w-80 sm:w-96 p-5 sm:p-6 shadow-2xl text-neutral-900 dark:text-white space-y-4 animate-slide-up relative">
            <button 
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setShowAdminStatusPopup(false);
              }}
              className="absolute top-4 right-4 z-20 text-neutral-500 hover:text-[#ff5f00] hover:bg-neutral-200 dark:hover:bg-neutral-700 bg-neutral-150 dark:bg-neutral-800 p-1.5 rounded-full transition-all duration-200 cursor-pointer flex items-center justify-center shadow-xs"
              title="Close Admin Availability Desk"
              aria-label="Close"
            >
              <X className="h-4 w-4" />
            </button>

            {/* Header */}
            <div>
              <div className="flex items-center gap-2 mb-1.5 relative">
                <span className={`inline-block w-2.5 h-2.5 rounded-full ${
                  adminAvailability === "Online" ? "bg-emerald-500 animate-ping" :
                  adminAvailability === "Busy" ? "bg-amber-500" :
                  adminAvailability === "Away" ? "bg-red-500" : "bg-neutral-500"
                }`} />
                <span className={`inline-block w-2.5 h-2.5 rounded-full absolute top-0.5 left-0 ${
                  adminAvailability === "Online" ? "bg-emerald-500" :
                  adminAvailability === "Busy" ? "bg-amber-500" :
                  adminAvailability === "Away" ? "bg-red-500" : "bg-neutral-500"
                }`} />
                <h4 className="font-display font-black text-sm uppercase tracking-wide ml-4">
                  Admin Availability Desk
                </h4>
              </div>
              <span className="text-[10px] uppercase font-bold text-neutral-405 block ml-4">Shrawan Effects Coordinator</span>
            </div>

            {/* Status Display Area */}
            <div className="bg-neutral-50 dark:bg-[#232521] border border-neutral-150 dark:border-neutral-800 p-3.5 rounded-xl space-y-1.5">
              <div className="flex items-center gap-1.5 font-bold text-xs">
                <span className={`${
                  adminAvailability === "Online" ? "text-emerald-500" :
                  adminAvailability === "Busy" ? "text-amber-500" :
                  adminAvailability === "Away" ? "text-red-500" : "text-neutral-550"
                } uppercase tracking-wider`}>
                  {adminAvailability}
                </span>
                <span className="text-neutral-400">&bull;</span>
                <span className="text-neutral-500 dark:text-neutral-400 font-medium">Currently Set</span>
              </div>
              <p className="text-xs text-neutral-650 dark:text-neutral-300 leading-relaxed font-sans italic">
                "{adminStatusText}"
              </p>
            </div>

            {/* Public Connected Social Channels */}
            <div className="space-y-2">
              <span className="text-[10px] font-extrabold uppercase text-neutral-400 tracking-wider">Connected Social Channels</span>
              <div className="grid grid-cols-2 gap-2">
                {socialLinks.map((sl) => {
                  const Icon = sl.icon === "Github" ? Github : sl.icon === "Linkedin" ? Linkedin : sl.icon === "Twitter" ? Twitter : Globe;
                  return (
                    <a
                      key={sl.id}
                      href={sl.url}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center gap-2 p-2 bg-neutral-100 hover:bg-[#ff5f00]/10 dark:bg-[#232521] border border-neutral-250/20 rounded-xl transition-all hover:border-[#ff5f00] text-xs font-semibold select-none group"
                    >
                      <Icon className="h-4 w-4 text-neutral-500 dark:text-neutral-450 group-hover:text-[#ff5f00]" />
                      <span className="truncate text-neutral-700 dark:text-neutral-200 group-hover:text-[#ff5f00]">{sl.label}</span>
                    </a>
                  );
                })}
              </div>
            </div>

            {/* Control Panel: If Admin is Login, render editor directly in the popup card */}
            {activeUser && activeUser.role === "admin" && (
              <div className="border-t border-dashed border-neutral-200 dark:border-neutral-800 pt-3.5 mt-2 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-[#ff5f00]">
                    <Settings className="h-4 w-4" />
                    <span className="text-[11px] font-black uppercase tracking-wider">Admin Status Console</span>
                  </div>
                  <button
                    onClick={() => setShowAdminStatusEditor(!showAdminStatusEditor)}
                    className="text-[10px] font-bold text-[#ff5f00] hover:underline uppercase cursor-pointer"
                  >
                    {showAdminStatusEditor ? "Hide Configs ✕" : "Configure Status 🛠️"}
                  </button>
                </div>

                {showAdminStatusEditor && (
                  <div className="space-y-3 animate-fade-in text-xs max-h-64 overflow-y-auto pr-1">
                    {/* Choose status */}
                    <div className="space-y-1 text-left">
                      <label className="block text-[10px] uppercase font-bold text-neutral-450">Availability Status</label>
                      <select
                        value={adminAvailability}
                        onChange={(e) => {
                          const val = e.target.value as any;
                          setAdminAvailability(val);
                          localStorage.setItem("admin_availability", val);
                          triggerToast(`Admin updated status to ${val.toUpperCase()}`);
                        }}
                        className="w-full bg-neutral-100 dark:bg-[#2a2c28] border border-neutral-300 dark:border-neutral-700 rounded-lg p-2 text-xs font-medium focus:outline-hidden focus:border-[#ff5f00] text-neutral-850 dark:text-neutral-200"
                      >
                        <option value="Online">🟢 Online</option>
                        <option value="Away">🔴 Away</option>
                        <option value="Busy">🟡 Busy</option>
                        <option value="Offline">⚫ Offline</option>
                      </select>
                    </div>

                    {/* Status Note */}
                    <div className="space-y-1 text-left">
                      <label className="block text-[10px] uppercase font-bold text-neutral-450">Availability Message</label>
                      <textarea
                        value={adminStatusText}
                        onChange={(e) => {
                          setAdminStatusText(e.target.value);
                          localStorage.setItem("admin_status_text", e.target.value);
                        }}
                        rows={2}
                        placeholder="Dynamic message for other readers..."
                        className="w-full bg-neutral-100 dark:bg-[#2a2c28] border border-neutral-300 dark:border-neutral-700 rounded-lg p-2 text-xs font-sans focus:outline-hidden focus:border-[#ff5f00] text-neutral-850 dark:text-neutral-200"
                      />
                    </div>

                    {/* EDIT APP ASSETS / BRANDING */}
                    <div className="space-y-2.5 border-t border-neutral-150 dark:border-neutral-850 pt-3 text-left">
                      <div className="flex items-center justify-between">
                        <label className="block text-[10px] uppercase font-bold text-[#ff5f00] tracking-wider">App Branding & Assets</label>
                        {(appLogo || appFavicon) && (
                          <button
                            type="button"
                            onClick={() => {
                              setAppLogo("");
                              setAppFavicon("");
                              localStorage.removeItem("app_logo");
                              localStorage.removeItem("app_favicon");
                              triggerToast("Branding assets reset to defaults.");
                            }}
                            className="text-[9px] hover:underline text-red-500 font-bold uppercase transition cursor-pointer"
                          >
                            Reset ✕
                          </button>
                        )}
                      </div>

                      {/* 1. APP LOGO ASSET */}
                      <div className="space-y-1 bg-neutral-50 dark:bg-neutral-850 p-2 rounded-xl border border-neutral-150 dark:border-neutral-800">
                        <span className="block text-[9px] font-black uppercase text-neutral-500 tracking-wider">Dynamic App Logo</span>
                        
                        {/* Preview */}
                        <div className="flex items-center gap-2 mb-1.5 p-1 bg-white dark:bg-[#1a1b18] rounded border border-neutral-150 dark:border-neutral-800 max-w-max">
                          {appLogo ? (
                            <img src={appLogo} alt="Logo Prev" className="h-8 max-w-[80px] object-contain rounded" />
                          ) : (
                            <div className="h-8 w-8 rounded bg-[#ff5f00] text-white flex items-center justify-center font-black text-xs">SE</div>
                          )}
                          <span className="text-[9px] text-neutral-400 italic">Header & Footer View</span>
                        </div>

                        {/* File Upload / Selector */}
                        <div className="flex items-center gap-1">
                          <label className="flex-1 bg-white hover:bg-neutral-100 dark:bg-[#1a1b18] dark:hover:bg-neutral-800 border border-dashed border-neutral-300 dark:border-neutral-700 text-[10px] font-bold p-1 px-2.5 rounded-md cursor-pointer text-center text-neutral-600 dark:text-neutral-400 transition-colors flex items-center justify-center gap-1 active:scale-95">
                            <Upload className="h-3 w-3 text-[#ff5f00]" />
                            <span>Upload Logo Image</span>
                            <input
                              type="file"
                              accept="image/*"
                              onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (file) {
                                  const reader = new FileReader();
                                  reader.onloadend = () => {
                                    const base64 = reader.result as string;
                                    setAppLogo(base64);
                                    try {
                                      localStorage.setItem("app_logo", base64);
                                      triggerToast("Logo uploaded and updated successfully!");
                                    } catch (_) {
                                      triggerToast("File too large, please enter an image URL instead.");
                                    }
                                  };
                                  reader.readAsDataURL(file);
                                }
                              }}
                              className="hidden"
                            />
                          </label>
                        </div>

                        {/* Direct URL input */}
                        <div className="mt-1 flex items-center gap-1 bg-neutral-200/50 dark:bg-[#1f201d] rounded-md p-1 border border-neutral-300/30">
                          <span className="text-[9px] font-bold text-neutral-400">URL:</span>
                          <input
                            type="text"
                            value={appLogo}
                            onChange={(e) => {
                              const val = e.target.value;
                              setAppLogo(val);
                              localStorage.setItem("app_logo", val);
                            }}
                            placeholder="Or paste URL..."
                            className="bg-transparent text-[10px] font-sans flex-grow focus:outline-hidden text-neutral-850 dark:text-neutral-200 p-0.5"
                          />
                        </div>
                      </div>

                      {/* 2. FAVICON ASSET */}
                      <div className="space-y-1 bg-neutral-50 dark:bg-neutral-850 p-2 rounded-xl border border-neutral-150 dark:border-neutral-800">
                        <span className="block text-[9px] font-black uppercase text-neutral-500 tracking-wider">Dynamic browser Favicon</span>
                        
                        {/* Preview */}
                        <div className="flex items-center gap-2 mb-1.5 p-1 bg-white dark:bg-[#1a1b18] rounded border border-neutral-150 dark:border-neutral-800 max-w-max">
                          {appFavicon ? (
                            <img src={appFavicon} alt="Favicon Prev" className="h-5 w-5 object-contain rounded" />
                          ) : (
                            <div className="h-5 w-5 rounded bg-[#ff5f00] text-white flex items-center justify-center font-black text-[9px]">SE</div>
                          )}
                          <span className="text-[9px] text-neutral-400 italic">Browser Tab Icon</span>
                        </div>

                        {/* File Upload / Selector */}
                        <div className="flex items-center gap-1">
                          <label className="flex-1 bg-white hover:bg-neutral-100 dark:bg-[#1a1b18] dark:hover:bg-neutral-800 border border-dashed border-neutral-300 dark:border-neutral-700 text-[10px] font-bold p-1 px-2.5 rounded-md cursor-pointer text-center text-neutral-600 dark:text-neutral-400 transition-colors flex items-center justify-center gap-1 active:scale-95">
                            <Upload className="h-3 w-3 text-[#ff5f00]" />
                            <span>Upload Favicon File</span>
                            <input
                              type="file"
                              accept="image/*"
                              onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (file) {
                                  const reader = new FileReader();
                                  reader.onloadend = () => {
                                    const base64 = reader.result as string;
                                    setAppFavicon(base64);
                                    try {
                                      localStorage.setItem("app_favicon", base64);
                                      triggerToast("Favicon uploaded and updated successfully!");
                                    } catch (_) {
                                      triggerToast("Favicon too large, please enter an image URL instead.");
                                    }
                                  };
                                  reader.readAsDataURL(file);
                                }
                              }}
                              className="hidden"
                            />
                          </label>
                        </div>

                        {/* Direct URL input */}
                        <div className="mt-1 flex items-center gap-1 bg-neutral-200/50 dark:bg-[#1f201d] rounded-md p-1 border border-neutral-300/30">
                          <span className="text-[9px] font-bold text-neutral-400">URL:</span>
                          <input
                            type="text"
                            value={appFavicon}
                            onChange={(e) => {
                              const val = e.target.value;
                              setAppFavicon(val);
                              localStorage.setItem("app_favicon", val);
                            }}
                            placeholder="Or paste URL..."
                            className="bg-transparent text-[10px] font-sans flex-grow focus:outline-hidden text-neutral-850 dark:text-neutral-200 p-0.5"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Dynamic Social Links URLs */}
                    <div className="space-y-2 border-t border-neutral-150 dark:border-neutral-800 pt-2 text-left">
                      <label className="block text-[10px] uppercase font-bold text-[#ff5f00] tracking-wider">Edit Social URLs</label>
                      {socialLinks.map((sl, idx) => (
                        <div key={sl.id} className="flex items-center gap-2">
                          <span className="w-16 text-[9px] font-bold uppercase text-neutral-450">{sl.label}:</span>
                          <input
                            type="text"
                            value={sl.url}
                            onChange={(e) => {
                              const updated = [...socialLinks];
                              updated[idx].url = e.target.value;
                              setSocialLinks(updated);
                              localStorage.setItem("shrawan_socials", JSON.stringify(updated));
                            }}
                            className="bg-neutral-100 dark:bg-[#2a2c28] border border-[#ff5f00]/30 dark:border-neutral-700 text-xs rounded-md p-1.5 flex-1 focus:outline-hidden focus:border-[#ff5f00] text-neutral-850 dark:text-neutral-200"
                            placeholder="https://..."
                          />
                        </div>
                      ))}
                    </div>
                    <div className="text-[9px] text-neutral-400 italic text-center">Changes persist instantly.</div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>

    </div>
  );
}

// Simple fallback user icon indicator 
function AppUserIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  );
}
