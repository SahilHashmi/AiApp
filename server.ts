import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { initialUsers, initialPosts, initialComments, initialProjects, initialServices, initialWebStories } from "./src/data/initialData";
import { initialPageContents } from "./src/data/pageInitialData";
import { BlogPost, Comment, ContactMessage, Project, Service, User, AnalyticsSummary, WebStory } from "./src/types";

const PORT = 3000;
const DB_FILE = path.join(process.cwd(), "src", "data", "db.json");

import multer from "multer";

const UPLOADS_DIR = path.join(process.cwd(), "uploads");
if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, UPLOADS_DIR);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname);
    const base = path.basename(file.originalname, ext).toLowerCase().replace(/[^a-z0-9]+/g, "-");
    cb(null, `${base || "file"}-${uniqueSuffix}${ext}`);
  }
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 100 * 1024 * 1024 // 100MB limit for video support
  }
});

// Ensure data directory exists
const dataDir = path.dirname(DB_FILE);
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

// Ensure db.json exists with initial data
export interface Category {
  id: string;
  name: string;
  slug: string;
  url: string;
  description: string;
  createdAt: string;
}

const initialCategories: Category[] = [
  { id: "cat-1", name: "Species", slug: "species", url: "/blogs?category=species", description: "Wildlife monitoring and protection initiatives", createdAt: "September 01, 2023" },
  { id: "cat-2", name: "Habitat Corridors", slug: "habitat-corridors", url: "/blogs?category=habitat-corridors", description: "Ecological pathways to restore landscape connectivity", createdAt: "September 05, 2023" },
  { id: "cat-3", name: "Ocean Guarding", slug: "ocean-guarding", url: "/blogs?category=ocean-guarding", description: "Marine biosphere tracking and marine conservation", createdAt: "September 10, 2023" },
  { id: "cat-4", name: "Technology", slug: "technology", url: "/blogs?category=technology", description: "Cutting edge technology for environmental tracking", createdAt: "September 15, 2023" },
  { id: "cat-5", name: "Education", slug: "education", url: "/blogs?category=education", description: "Youth outreach, training, and community empowerment", createdAt: "September 20, 2023" }
];

interface DatabaseSchema {
  users: User[];
  posts: BlogPost[];
  comments: Comment[];
  projects: Project[];
  services: Service[];
  contactMessages: ContactMessage[];
  pages?: Record<string, string>;
  categories?: Category[];
  stories?: WebStory[];
}

let db: DatabaseSchema = {
  users: initialUsers,
  posts: initialPosts,
  comments: initialComments,
  projects: initialProjects,
  services: initialServices,
  contactMessages: [],
  pages: initialPageContents,
  categories: initialCategories,
  stories: initialWebStories
};

if (fs.existsSync(DB_FILE)) {
  try {
    const raw = fs.readFileSync(DB_FILE, "utf-8");
    db = JSON.parse(raw);
    console.log("Loaded existing local JSON database.");
    let needsWrite = false;

    // Migrate existing database users to have passwords and authenticator codes if they are missing
    let updatedUsers = false;
    db.users = db.users.map(user => {
      const initial = initialUsers.find(u => u.email.toLowerCase() === user.email.toLowerCase());
      if (initial) {
        if (!user.password && initial.password) {
          user.password = initial.password;
          updatedUsers = true;
        }
        if (!user.authenticatorCode && initial.authenticatorCode) {
          user.authenticatorCode = initial.authenticatorCode;
          updatedUsers = true;
        }
      } else {
        if (!user.password) {
          user.password = "reader123";
          user.authenticatorCode = "123456";
          updatedUsers = true;
        }
      }
      return user;
    });

    if (updatedUsers) {
      needsWrite = true;
      console.log("Migrated user passwords and authenticator codes.");
    }

    if (!db.pages || Object.keys(db.pages).length === 0) {
      db.pages = initialPageContents;
      needsWrite = true;
      console.log("Bootstrapped missing page contents to db.json.");
    }
    if (!db.categories || db.categories.length === 0) {
      db.categories = [...initialCategories];
      needsWrite = true;
      console.log("Bootstrapped missing categories to db.json.");
    }
    if (!db.stories || db.stories.length === 0) {
      db.stories = [...initialWebStories];
      needsWrite = true;
      console.log("Bootstrapped missing stories to db.json.");
    }
    if (needsWrite) {
      fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2));
    }
  } catch (err) {
    console.error("Local JSON database corrupted, rebuilding...", err);
    fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2));
  }
} else {
  console.log("No local JSON database found. Bootstrapping with initial visual data.");
  if (!db.pages) db.pages = initialPageContents;
  if (!db.categories) db.categories = [...initialCategories];
  if (!db.stories) db.stories = [...initialWebStories];
  fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2));
}

function saveDb() {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2));
  } catch (err) {
    console.error("Error saving to local JSON database: ", err);
  }
}

async function startServer() {
  const app = express();
  app.use(express.json());
  app.use("/uploads", express.static(path.join(process.cwd(), "uploads")));

  // API Middleware to authorize requests based on a token or user header
  app.use((req, res, next) => {
    // We pass custom user context headers in our client requests
    const userId = req.headers["x-user-id"] as string;
    if (userId) {
      const user = db.users.find(u => u.id === userId);
      if (user) {
        (req as any).user = user;
      }
    }
    next();
  });

  // API Endpoints
  // 0. Media Library & File Upload APIs
  app.get("/api/media", (req, res) => {
    try {
      if (!fs.existsSync(UPLOADS_DIR)) {
        res.json([]);
        return;
      }
      const files = fs.readdirSync(UPLOADS_DIR);
      const list = files.map(file => {
        const filePath = path.join(UPLOADS_DIR, file);
        const stats = fs.statSync(filePath);
        const ext = path.extname(file).toLowerCase();
        
        let type = "other";
        if ([".png", ".jpg", ".jpeg", ".gif", ".svg", ".webp"].includes(ext)) {
          type = "image";
        } else if ([".mp4", ".mov", ".avi", ".mkv", ".webm"].includes(ext)) {
          type = "video";
        } else if ([".mp3", ".wav", ".ogg", ".m4a"].includes(ext)) {
          type = "audio";
        } else if ([".pdf", ".doc", ".docx", ".xls", ".xlsx", ".txt"].includes(ext)) {
          type = "document";
        }

        return {
          name: file,
          url: `/uploads/${file}`,
          size: stats.size,
          type,
          createdAt: stats.birthtime
        };
      });
      
      // Sort newest first
      list.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
      res.json(list);
    } catch (err) {
      res.status(500).json({ error: "Failed to read media directory" });
    }
  });

  app.post("/api/upload", upload.single("file"), (req, res) => {
    const user = (req as any).user;
    if (!user || (user.role !== "admin" && user.role !== "author")) {
      res.status(403).json({ error: "Only admins and authors can upload files" });
      return;
    }

    if (!req.file) {
      res.status(400).json({ error: "No file was attached to the request" });
      return;
    }

    res.json({
      success: true,
      name: req.file.filename,
      url: `/uploads/${req.file.filename}`,
      size: req.file.size,
      mimetype: req.file.mimetype
    });
  });

  app.delete("/api/media/:name", (req, res) => {
    const user = (req as any).user;
    if (!user || user.role !== "admin") {
      res.status(403).json({ error: "Only admins can delete files from the media library" });
      return;
    }

    const { name } = req.params;
    const safeName = path.basename(name);
    const filePath = path.join(UPLOADS_DIR, safeName);

    if (fs.existsSync(filePath)) {
      try {
        fs.unlinkSync(filePath);
        res.json({ success: true, message: "File deleted successfully" });
      } catch (err) {
        res.status(500).json({ error: "Failed to delete file from disk" });
      }
    } else {
      res.status(404).json({ error: "File not found" });
    }
  });

  // 1. Authentication
  app.post("/api/auth/login", (req, res) => {
    const { email, password } = req.body;
    if (!email) {
      res.status(400).json({ error: "Email is required" });
      return;
    }

    // Normalized email lookup
    const normalEmail = email.trim().toLowerCase();
    let user = db.users.find(u => u.email.toLowerCase() === normalEmail);

    if (!user) {
      // Dynamic sign-up for readers or custom authors
      const isCustomAdmin = normalEmail === "shrawaneffects@gmail.com";
      const isAuthorDomain = normalEmail.includes("@author.com") || normalEmail === "flora.fauna@example.com";
      const role = isCustomAdmin ? "admin" : isAuthorDomain ? "author" : "reader";
      const username = email.split("@")[0];
      const capitalizedUsername = username.charAt(0).toUpperCase() + username.slice(1);
      const defaultPass = role === "admin" ? "admin123" : role === "author" ? "author123" : "reader123";
      
      user = {
        id: "user-" + Date.now(),
        username: capitalizedUsername,
        email: normalEmail,
        role: role,
        avatar: `https://images.unsplash.com/photo-${role === 'admin' ? '1507003211169-0a1dd7228f2d' : role === 'author' ? '1534528741775-53994a69daeb' : '1494790108377-be9c29b29330'}?auto=format&fit=crop&w=150&h=150&q=80`,
        password: defaultPass,
        authenticatorCode: "123456"
      };
      
      db.users.push(user);
      saveDb();
    }

    // Check password if user has password set
    if (user.password && user.password !== password) {
      res.status(401).json({ error: "Invalid password for this registered authority." });
      return;
    }

    res.json({ user });
  });

  app.post("/api/auth/restore-password", (req, res) => {
    const { email, authenticatorCode, newPassword } = req.body;
    if (!email || !authenticatorCode || !newPassword) {
      res.status(400).json({ error: "Email, Authenticator Code, and New Password are required" });
      return;
    }

    const normalEmail = email.trim().toLowerCase();
    const user = db.users.find(u => u.email.toLowerCase() === normalEmail);

    if (!user) {
      res.status(404).json({ error: "Registered email not found." });
      return;
    }

    if (user.authenticatorCode !== authenticatorCode.trim()) {
      res.status(401).json({ error: "Invalid authenticator code." });
      return;
    }

    user.password = newPassword;
    saveDb();

    res.json({ success: true, message: "Password successfully restored. You can now log in!" });
  });

  // 2. Blog Posts
  app.get("/api/posts", (req, res) => {
    const { category, search, all } = req.query;
    let list = [...db.posts];

    // Unless 'all' is true (which is for auth/author view), only show published
    if (all !== "true") {
      list = list.filter(p => p.published);
    }

    if (category) {
      list = list.filter(p => p.category.toLowerCase() === (category as string).toLowerCase());
    }

    if (search) {
      const query = (search as string).toLowerCase();
      list = list.filter(p => 
        p.title.toLowerCase().includes(query) || 
        p.excerpt.toLowerCase().includes(query) || 
        p.content.toLowerCase().includes(query)
      );
    }

    // Sort by recent first
    list.sort((a, b) => {
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });

    res.json(list);
  });

  app.get("/api/posts/:id", (req, res) => {
    const { id } = req.params;
    // Find by ID or Slug
    const postIndex = db.posts.findIndex(p => p.id === id || p.slug === id);
    if (postIndex === -1) {
      res.status(404).json({ error: "Blog post not found" });
      return;
    }

    // Increment Views
    db.posts[postIndex].views += 1;
    saveDb();

    res.json(db.posts[postIndex]);
  });

  app.post("/api/posts", (req, res) => {
    const user = (req as any).user;
    if (!user || (user.role !== "admin" && user.role !== "author")) {
      res.status(403).json({ error: "Only admins and authors can create posts" });
      return;
    }

    const { title, excerpt, content, coverImage, coverAlt, category, published, metaTitle, metaDescription, slug: customSlug } = req.body;
    if (!title || !content) {
      res.status(400).json({ error: "Title and content are required" });
      return;
    }

    if (!coverAlt || !coverAlt.trim()) {
      res.status(400).json({ error: "Alternative accessibility text (Alt Text) is mandatory for the blog cover image." });
      return;
    }

    let finalSlug = customSlug ? customSlug.trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "") : title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");

    // Ensure finalSlug is unique
    let attempt = 1;
    let baseSlug = finalSlug;
    while (db.posts.some(p => p.slug === finalSlug)) {
        finalSlug = `${baseSlug}-${attempt}`;
        attempt++;
    }

    const wordCount = content.replace(/<[^>]*>/g, "").split(/\s+/).length;
    const readingTimeMinutes = Math.max(1, Math.ceil(wordCount / 200));

    const newPost: BlogPost = {
      id: "post-" + Date.now(),
      title,
      slug: finalSlug,
      excerpt: excerpt || content.replace(/<[^>]*>/g, "").slice(0, 150) + "...",
      content,
      coverImage: coverImage || "https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=800&q=80",
      coverAlt: coverAlt.trim(),
      author: {
        name: user.username,
        avatar: user.avatar,
        role: user.role === "admin" ? "General Manager" : "Wildlife Biologist"
      },
      category: category || "Environment",
      createdAt: new Date().toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" }),
      views: 0,
      likes: 0,
      readingTime: `${readingTimeMinutes} min read`,
      published: published !== undefined ? published : true,
      metaTitle: metaTitle || title,
      metaDescription: metaDescription || excerpt || content.replace(/<[^>]*>/g, "").slice(0, 150) + "..."
    };

    db.posts.push(newPost);
    saveDb();

    res.status(201).json(newPost);
  });

  app.put("/api/posts/:id", (req, res) => {
    const user = (req as any).user;
    if (!user || (user.role !== "admin" && user.role !== "author")) {
      res.status(403).json({ error: "Unauthorized" });
      return;
    }

    const { id } = req.params;
    const postIndex = db.posts.findIndex(p => p.id === id);
    if (postIndex === -1) {
      res.status(404).json({ error: "Post not found" });
      return;
    }

    const post = db.posts[postIndex];

    // Authors can only edit their own posts
    if (user.role === "author" && post.author.name !== user.username) {
      res.status(403).json({ error: "You can only edit your own posts" });
      return;
    }

    const { title, excerpt, content, coverImage, coverAlt, category, published, metaTitle, metaDescription, slug: customSlug } = req.body;

    if (coverAlt !== undefined) {
      if (!coverAlt.trim()) {
        res.status(400).json({ error: "Alternative accessibility text (Alt Text) is mandatory for the blog cover image." });
        return;
      }
      post.coverAlt = coverAlt.trim();
    }

    if (title) {
      post.title = title;
    }

    if (customSlug) {
      let finalSlug = customSlug.trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");

      if (finalSlug !== post.slug) {
        let attempt = 1;
        let baseSlug = finalSlug;
        while (db.posts.some(p => p.slug === finalSlug)) {
          finalSlug = `${baseSlug}-${attempt}`;
          attempt++;
        }
        post.slug = finalSlug;
      }
    } else if (title) {
      let finalSlug = title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");

      if (finalSlug !== post.slug) {
        let attempt = 1;
        let baseSlug = finalSlug;
        while (db.posts.some(p => p.slug === finalSlug)) {
          finalSlug = `${baseSlug}-${attempt}`;
          attempt++;
        }
        post.slug = finalSlug;
      }
    }

    if (excerpt !== undefined) post.excerpt = excerpt;
    if (content) {
      post.content = content;
      const wordCount = content.replace(/<[^>]*>/g, "").split(/\s+/).length;
      const readingTimeMinutes = Math.max(1, Math.ceil(wordCount / 200));
      post.readingTime = `${readingTimeMinutes} min read`;
    }
    if (coverImage) post.coverImage = coverImage;
    if (category) post.category = category;
    if (published !== undefined) post.published = published;
    if (metaTitle !== undefined) post.metaTitle = metaTitle;
    if (metaDescription !== undefined) post.metaDescription = metaDescription;

    db.posts[postIndex] = post;
    saveDb();

    res.json(post);
  });

  app.delete("/api/posts/:id", (req, res) => {
    const user = (req as any).user;
    if (!user || (user.role !== "admin" && user.role !== "author")) {
      res.status(403).json({ error: "Unauthorized" });
      return;
    }

    const { id } = req.params;
    const postIndex = db.posts.findIndex(p => p.id === id);
    if (postIndex === -1) {
      res.status(404).json({ error: "Post not found" });
      return;
    }

    const post = db.posts[postIndex];
    if (user.role === "author" && post.author.name !== user.username) {
      res.status(403).json({ error: "You can only delete your own posts" });
      return;
    }

    db.posts.splice(postIndex, 1);
    // Also delete associated comments
    db.comments = db.comments.filter(c => c.postId !== id);
    saveDb();

    res.json({ success: true });
  });

  // 3. Post Likes
  app.post("/api/posts/:id/like", (req, res) => {
    const { id } = req.params;
    const postIndex = db.posts.findIndex(p => p.id === id || p.slug === id);
    if (postIndex === -1) {
      res.status(404).json({ error: "Post not found" });
      return;
    }

    db.posts[postIndex].likes += 1;
    saveDb();

    res.json({ success: true, likes: db.posts[postIndex].likes });
  });

  // 4. Comments with Moderation
  app.get("/api/posts/:postId/comments", (req, res) => {
    const { postId } = req.params;
    const user = (req as any).user;
    const post = db.posts.find(p => p.id === postId || p.slug === postId);
    if (!post) {
      res.status(404).json({ error: "Post not found" });
      return;
    }

    let commentsList = db.comments.filter(c => c.postId === post.id);

    // Filter unapproved comments unless it is an Admin, or the specific post's Author
    const isModerator = user && (user.role === "admin" || (user.role === "author" && post.author.name === user.username));
    if (!isModerator) {
      commentsList = commentsList.filter(c => c.approved);
    }

    commentsList.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    res.json(commentsList);
  });

  app.post("/api/posts/:postId/comments", (req, res) => {
    const { postId } = req.params;
    const { authorName, content, authorAvatar } = req.body;
    const user = (req as any).user;
    
    if (!authorName || !content) {
      res.status(400).json({ error: "Name and comment content are required" });
      return;
    }

    const post = db.posts.find(p => p.id === postId || p.slug === postId);
    if (!post) {
      res.status(404).json({ error: "Post not found" });
      return;
    }

    // Auto-approve if user is admin or the post author
    const isAutoApproved = user && (user.role === "admin" || (user.role === "author" && post.author.name === user.username));

    const newComment: Comment = {
      id: "comment-" + Date.now(),
      postId: post.id,
      authorName,
      authorAvatar: authorAvatar || `https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&h=150&q=80`,
      content,
      createdAt: new Date().toISOString(),
      approved: isAutoApproved ? true : false
    };

    db.comments.push(newComment);
    saveDb();

    res.status(201).json(newComment);
  });

  // Admin routes for comments list and approval moderation
  app.get("/api/comments", (req, res) => {
    const user = (req as any).user;
    if (!user || user.role !== "admin") {
      res.status(403).json({ error: "Only global Administrators can manage comments" });
      return;
    }

    const mappedComments = db.comments.map(c => {
      const post = db.posts.find(p => p.id === c.postId);
      return {
        ...c,
        postTitle: post ? post.title : "Unknown Post",
        postSlug: post ? post.slug : ""
      };
    });

    mappedComments.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    res.json(mappedComments);
  });

  app.put("/api/comments/:id/approve", (req, res) => {
    const user = (req as any).user;
    if (!user || user.role !== "admin") {
      res.status(403).json({ error: "Only global Administrators can moderate comments" });
      return;
    }

    const { id } = req.params;
    const { approved } = req.body;
    const commentIndex = db.comments.findIndex(c => c.id === id);

    if (commentIndex === -1) {
      res.status(404).json({ error: "Comment not found" });
      return;
    }

    db.comments[commentIndex].approved = approved !== undefined ? approved : true;
    saveDb();

    res.json(db.comments[commentIndex]);
  });

  app.delete("/api/comments/:id", (req, res) => {
    const user = (req as any).user;
    if (!user || user.role !== "admin") {
      res.status(403).json({ error: "Only global Administrators can delete comments" });
      return;
    }

    const { id } = req.params;
    const commentIndex = db.comments.findIndex(c => c.id === id);

    if (commentIndex === -1) {
      res.status(404).json({ error: "Comment not found" });
      return;
    }

    db.comments.splice(commentIndex, 1);
    saveDb();

    res.json({ success: true });
  });

  app.post("/api/comments/:id/flag", (req, res) => {
    const { id } = req.params;
    const { reason } = req.body;

    const commentIndex = db.comments.findIndex(c => c.id === id);
    if (commentIndex === -1) {
      res.status(404).json({ error: "Comment not found" });
      return;
    }

    db.comments[commentIndex].flagged = true;
    db.comments[commentIndex].flagReason = reason && reason.trim() ? reason.trim() : "Flagged for safety moderation review.";
    saveDb();

    res.json({ success: true, comment: db.comments[commentIndex] });
  });

  app.put("/api/comments/:id/clear-flag", (req, res) => {
    const user = (req as any).user;
    if (!user || user.role !== "admin") {
      res.status(403).json({ error: "Only global Administrators can configure moderation" });
      return;
    }

    const { id } = req.params;
    const commentIndex = db.comments.findIndex(c => c.id === id);

    if (commentIndex === -1) {
      res.status(404).json({ error: "Comment not found" });
      return;
    }

    db.comments[commentIndex].flagged = false;
    db.comments[commentIndex].flagReason = undefined;
    saveDb();

    res.json(db.comments[commentIndex]);
  });

  // 5. Contact Enquiries
  app.post("/api/contact", (req, res) => {
    const { name, email, subject, message } = req.body;
    if (!name || !email || !message) {
      res.status(400).json({ error: "Name, email and message are required" });
      return;
    }

    const newMessage: ContactMessage = {
      id: "msg-" + Date.now(),
      name,
      email,
      subject: subject || "No Subject",
      message,
      createdAt: new Date().toISOString()
    };

    db.contactMessages.push(newMessage);
    saveDb();

    res.json({ success: true, message: "Enquiry submitted successfully" });
  });

  app.get("/api/contacts", (req, res) => {
    const user = (req as any).user;
    if (!user || user.role !== "admin") {
      res.status(403).json({ error: "Only global Administrators can view messages" });
      return;
    }
    res.json(db.contactMessages);
  });

  // 6. Projects and Services Management (Optional dynamic elements)
  app.get("/api/projects", (req, res) => {
    res.json(db.projects);
  });

  app.post("/api/projects", (req, res) => {
    const user = (req as any).user;
    if (!user || user.role !== "admin") {
      res.status(403).json({ error: "Only admins can manage projects" });
      return;
    }

    const { title, description, category, image, imageAlt } = req.body;
    if (!title || !description) {
      res.status(400).json({ error: "Title and description are required" });
      return;
    }

    if (!imageAlt || !imageAlt.trim()) {
      res.status(400).json({ error: "Alternative accessibility text (Alt Text) is mandatory for the project showcase image." });
      return;
    }

    const newProject: Project = {
      id: "project-" + Date.now(),
      title,
      description,
      category: category || "Conservation",
      image: image || "https://images.unsplash.com/photo-1547036967-23d11aacaee0?auto=format&fit=crop&w=800&q=80",
      imageAlt: imageAlt.trim()
    };

    db.projects.push(newProject);
    saveDb();

    res.status(201).json(newProject);
  });

  app.put("/api/projects/:id", (req, res) => {
    const user = (req as any).user;
    if (!user || user.role !== "admin") {
      res.status(403).json({ error: "Only admins can manage projects" });
      return;
    }

    const { id } = req.params;
    const projectIndex = db.projects.findIndex(p => p.id === id);
    if (projectIndex === -1) {
      res.status(404).json({ error: "Project not found" });
      return;
    }

    const { title, description, category, image, imageAlt } = req.body;

    if (imageAlt !== undefined) {
      if (!imageAlt.trim()) {
        res.status(400).json({ error: "Alternative accessibility text (Alt Text) is mandatory for the project showcase image." });
        return;
      }
      db.projects[projectIndex].imageAlt = imageAlt.trim();
    }

    if (title) db.projects[projectIndex].title = title;
    if (description) db.projects[projectIndex].description = description;
    if (category) db.projects[projectIndex].category = category;
    if (image) db.projects[projectIndex].image = image;

    saveDb();
    res.json(db.projects[projectIndex]);
  });

  app.delete("/api/projects/:id", (req, res) => {
    const user = (req as any).user;
    if (!user || user.role !== "admin") {
      res.status(403).json({ error: "Only admins can manage projects" });
      return;
    }

    const { id } = req.params;
    const projectIndex = db.projects.findIndex(p => p.id === id);
    if (projectIndex === -1) {
      res.status(404).json({ error: "Project not found" });
      return;
    }

    db.projects.splice(projectIndex, 1);
    saveDb();
    res.json({ success: true });
  });

  app.get("/api/services", (req, res) => {
    res.json(db.services);
  });

  // 11. Web Stories CRUD
  app.get("/api/stories", (req, res) => {
    if (!db.stories) {
      db.stories = [...initialWebStories];
      saveDb();
    }
    res.json(db.stories);
  });

  app.get("/api/stories/:id", (req, res) => {
    const { id } = req.params;
    const story = db.stories?.find(s => s.id === id || s.slug === id);
    if (!story) {
      res.status(404).json({ error: "Story not found" });
      return;
    }
    res.json(story);
  });

  app.post("/api/stories", (req, res) => {
    const user = (req as any).user;
    if (!user || (user.role !== "admin" && user.role !== "author")) {
      res.status(403).json({ error: "Only administrators and authors can create stories" });
      return;
    }

    const { title, coverImage, description, publisher, publisherLogo, publishedDate, pages } = req.body;
    if (!title || !coverImage) {
      res.status(400).json({ error: "Title and Cover Image are required fields" });
      return;
    }

    const id = `ws-${Date.now()}`;
    const slug = generateSlug(title);
    
    const newStory: WebStory = {
      id,
      title,
      coverImage,
      description: description || "",
      publisher: publisher || "Shrawan Effects Flora Unit",
      publisherLogo: publisherLogo || "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=100&h=100&q=80",
      publishedDate: publishedDate || new Date().toISOString().split("T")[0],
      pages: pages || [],
      views: 0,
      likes: 0,
      slug
    };

    if (!db.stories) {
      db.stories = [];
    }
    db.stories.push(newStory);
    saveDb();
    res.json(newStory);
  });

  app.put("/api/stories/:id", (req, res) => {
    const user = (req as any).user;
    if (!user || (user.role !== "admin" && user.role !== "author")) {
      res.status(403).json({ error: "Only administrators and authors can update stories" });
      return;
    }

    const { id } = req.params;
    const storyIndex = db.stories?.findIndex(s => s.id === id);
    if (storyIndex === undefined || storyIndex === -1) {
      res.status(404).json({ error: "Story not found" });
      return;
    }

    const { title, coverImage, description, publisher, publisherLogo, publishedDate, pages } = req.body;
    if (!title || !coverImage) {
      res.status(400).json({ error: "Title and Cover Image are required fields" });
      return;
    }

    const existingStory = db.stories![storyIndex];
    const slug = generateSlug(title);

    db.stories![storyIndex] = {
      ...existingStory,
      title,
      coverImage,
      description: description || "",
      publisher: publisher || existingStory.publisher,
      publisherLogo: publisherLogo || existingStory.publisherLogo,
      publishedDate: publishedDate || existingStory.publishedDate,
      pages: pages || [],
      slug
    };

    saveDb();
    res.json(db.stories![storyIndex]);
  });

  app.delete("/api/stories/:id", (req, res) => {
    const user = (req as any).user;
    if (!user || user.role !== "admin") {
      res.status(403).json({ error: "Only administrators can delete web stories" });
      return;
    }

    const { id } = req.params;
    const storyIndex = db.stories?.findIndex(s => s.id === id);
    if (storyIndex === undefined || storyIndex === -1) {
      res.status(404).json({ error: "Story not found" });
      return;
    }

    db.stories!.splice(storyIndex, 1);
    saveDb();
    res.json({ success: true });
  });

  app.post("/api/stories/:id/like", (req, res) => {
    const { id } = req.params;
    const storyIndex = db.stories?.findIndex(s => s.id === id || s.slug === id);
    if (storyIndex === undefined || storyIndex === -1) {
      res.status(404).json({ error: "Story not found" });
      return;
    }

    const story = db.stories![storyIndex];
    story.likes = (story.likes || 0) + 1;
    saveDb();
    res.json({ success: true, likes: story.likes });
  });

  app.post("/api/stories/:id/view", (req, res) => {
    const { id } = req.params;
    const storyIndex = db.stories?.findIndex(s => s.id === id || s.slug === id);
    if (storyIndex === undefined || storyIndex === -1) {
      res.status(404).json({ error: "Story not found" });
      return;
    }

    const story = db.stories![storyIndex];
    story.views = (story.views || 0) + 1;
    saveDb();
    res.json({ success: true, views: story.views });
  });

  // Helper to generate a URL-friendly slug
  const generateSlug = (text: string): string => {
    return text
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
  };

  // Categories CRUD APIs
  app.get("/api/categories", (req, res) => {
    if (!db.categories) {
      db.categories = [...initialCategories];
      saveDb();
    } else {
      // Auto-backfill slugs and URLs if missing
      let altered = false;
      db.categories = db.categories.map(c => {
        if (!c.slug) {
          c.slug = generateSlug(c.name);
          altered = true;
        }
        if (!c.url) {
          c.url = `/blogs?category=${c.slug}`;
          altered = true;
        }
        return c;
      });
      if (altered) {
        saveDb();
      }
    }
    res.json(db.categories);
  });

  app.post("/api/categories", (req, res) => {
    const user = (req as any).user;
    if (!user || user.role !== "admin") {
      res.status(403).json({ error: "Only admins can manage categories" });
      return;
    }

    const { name, slug, url, description } = req.body;
    if (!name) {
      res.status(400).json({ error: "Category name is required" });
      return;
    }

    if (!db.categories) {
      db.categories = [...initialCategories];
    }

    const finalSlug = slug && slug.trim() ? generateSlug(slug) : generateSlug(name);

    // Verify uniqueness of slug
    const isDuplicate = db.categories.some(c => c.slug === finalSlug);
    if (isDuplicate) {
      res.status(405).json({ error: `A category with slug '${finalSlug}' already exists.` });
      return;
    }

    const newCategory = {
      id: "cat-" + Date.now(),
      name,
      slug: finalSlug,
      url: url && url.trim() ? url.trim() : `/blogs?category=${finalSlug}`,
      description: description || "",
      createdAt: new Date().toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })
    };

    db.categories.push(newCategory);
    saveDb();

    res.status(201).json(newCategory);
  });

  app.put("/api/categories/:id", (req, res) => {
    const user = (req as any).user;
    if (!user || user.role !== "admin") {
      res.status(403).json({ error: "Only admins can manage categories" });
      return;
    }

    const { id } = req.params;
    const { name, slug, url, description } = req.body;

    if (!db.categories) {
      db.categories = [...initialCategories];
    }

    const categoryIndex = db.categories.findIndex(c => c.id === id);
    if (categoryIndex === -1) {
      res.status(404).json({ error: "Category not found" });
      return;
    }

    if (name) {
      db.categories[categoryIndex].name = name;
    }

    if (slug !== undefined) {
      const updatedSlug = slug.trim() ? generateSlug(slug) : generateSlug(db.categories[categoryIndex].name);
      // Ensure unique slug amongst OTHER categories
      const isDuplicate = db.categories.some(c => c.id !== id && c.slug === updatedSlug);
      if (isDuplicate) {
        res.status(405).json({ error: `A category with slug '${updatedSlug}' already exists.` });
        return;
      }
      db.categories[categoryIndex].slug = updatedSlug;
    } else if (name) {
      // Auto-update slug if name changed and slug not explicitly defined
      const updatedSlug = generateSlug(name);
      const isDuplicate = db.categories.some(c => c.id !== id && c.slug === updatedSlug);
      if (!isDuplicate) {
        db.categories[categoryIndex].slug = updatedSlug;
      }
    }

    if (url !== undefined) {
      db.categories[categoryIndex].url = url.trim() ? url.trim() : `/blogs?category=${db.categories[categoryIndex].slug}`;
    }

    if (description !== undefined) {
      db.categories[categoryIndex].description = description;
    }

    saveDb();
    res.json(db.categories[categoryIndex]);
  });

  app.delete("/api/categories/:id", (req, res) => {
    const user = (req as any).user;
    if (!user || user.role !== "admin") {
      res.status(403).json({ error: "Only admins can manage categories" });
      return;
    }

    const { id } = req.params;

    if (!db.categories) {
      db.categories = [...initialCategories];
    }

    const categoryIndex = db.categories.findIndex(c => c.id === id);
    if (categoryIndex === -1) {
      res.status(404).json({ error: "Category not found" });
      return;
    }

    db.categories.splice(categoryIndex, 1);
    saveDb();

    res.json({ success: true });
  });

  // Pages Dynamic Content Manager
  app.get("/api/pages", (req, res) => {
    if (!db.pages) {
      db.pages = { ...initialPageContents };
      saveDb();
    } else {
      let updated = false;
      for (const key of Object.keys(initialPageContents)) {
        if (db.pages[key] === undefined) {
          db.pages[key] = initialPageContents[key];
          updated = true;
        }
      }
      if (updated) saveDb();
    }
    res.json(db.pages);
  });

  app.put("/api/pages/:pageKey", (req, res) => {
    const user = (req as any).user;
    if (!user || user.role !== "admin") {
      res.status(403).json({ error: "Only global Administrators can configure regional pages" });
      return;
    }

    const { pageKey } = req.params;
    const { content } = req.body;
    if (content === undefined || content === null) {
      res.status(400).json({ error: "Page content text is required" });
      return;
    }

    if (!db.pages) {
      db.pages = { ...initialPageContents };
    }

    db.pages[pageKey] = content;
    saveDb();
    res.json({ success: true, pageKey, content: db.pages[pageKey] });
  });

  // 7. Performance Tracking / Analytics Dashboard API
  app.get("/api/analytics", (req, res) => {
    const user = (req as any).user;
    if (!user || (user.role !== "admin" && user.role !== "author")) {
      res.status(403).json({ error: "Unauthorized access to performance tracking" });
      return;
    }

    let posts = [...db.posts];
    if (user.role === "author") {
      // Author only sees analytics of their own posts
      posts = posts.filter(p => p.author.name === user.username);
    }

    const totalViews = posts.reduce((sum, p) => sum + p.views, 0);
    const totalLikes = posts.reduce((sum, p) => sum + p.likes, 0);
    const totalPosts = posts.length;

    // Daily views progression (mock timelines paired to realistic numbers)
    const viewsByDay = [
      { date: "May 30", views: Math.floor(totalViews * 0.10) },
      { date: "May 31", views: Math.floor(totalViews * 0.12) },
      { date: "Jun 01", views: Math.floor(totalViews * 0.15) },
      { date: "Jun 02", views: Math.floor(totalViews * 0.13) },
      { date: "Jun 03", views: Math.floor(totalViews * 0.18) },
      { date: "Jun 04", views: Math.floor(totalViews * 0.20) },
      { date: "Jun 05", views: Math.floor(totalViews * 0.12) },
    ];

    // Popular categories counts
    const catsMap: { [name: string]: number } = {};
    posts.forEach(p => {
      catsMap[p.category] = (catsMap[p.category] || 0) + p.views;
    });
    const popularCategories = Object.keys(catsMap).map(name => ({
      name,
      count: catsMap[name]
    })).sort((a, b) => b.count - a.count);

    // Dynamic list ranking
    const postsPerformance = posts.map(p => ({
      id: p.id,
      title: p.title,
      views: p.views,
      likes: p.likes,
      readingTime: p.readingTime
    })).sort((a, b) => b.views - a.views);

    const data: AnalyticsSummary = {
      totalViews,
      totalLikes,
      totalPosts,
      viewsByDay,
      popularCategories,
      postsPerformance
    };

    res.json(data);
  });

  // 8. Dynamic XML Sitemap Route for SEO
  app.get("/sitemap.xml", (req, res) => {
    const posts = db.posts.filter(p => p.published);
    const host = req.headers.host || "localhost:3000";
    const protocol = req.secure ? "https" : "http";
    const baseUrl = `${protocol}://${host}`;
    
    let xml = `<?xml version="1.0" encoding="UTF-8"?>\n`;
    xml += `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n`;
    
    // Static main sections
    const mainSections = ["", "about", "projects", "services", "blogs", "contact"];
    mainSections.forEach(section => {
      xml += `  <url>\n`;
      xml += `    <loc>${baseUrl}/${section}</loc>\n`;
      xml += `    <changefreq>daily</changefreq>\n`;
      xml += `    <priority>${section === "" ? "1.0" : "0.8"}</priority>\n`;
      xml += `  </url>\n`;
    });
    
    // Dynamic blog posts
    posts.forEach(post => {
      xml += `  <url>\n`;
      xml += `    <loc>${baseUrl}/blogs/${post.slug}</loc>\n`;
      xml += `    <lastmod>${new Date().toISOString().split("T")[0]}</lastmod>\n`;
      xml += `    <changefreq>weekly</changefreq>\n`;
      xml += `    <priority>0.6</priority>\n`;
      xml += `  </url>\n`;
    });
    
    xml += `</urlset>`;
    
    res.header("Content-Type", "application/xml");
    res.send(xml);
  });

  // Serve Frontend configuration
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running secure fullstack server on port ${PORT}`);
  });
}

startServer();
