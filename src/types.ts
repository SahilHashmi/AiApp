export type UserRole = "admin" | "author" | "reader";

export interface User {
  id: string;
  username: string;
  email: string;
  role: UserRole;
  avatar: string;
  password?: string;
  authenticatorCode?: string;
}

export interface BlogPost {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  coverImage: string;
  coverAlt?: string; // Accessible image alternative description
  author: {
    name: string;
    avatar: string;
    role: string;
  };
  category: string;
  createdAt: string;
  views: number;
  likes: number;
  readingTime: string;
  published: boolean;
  metaTitle?: string;
  metaDescription?: string;
}

export interface WebStoryPage {
  id: string;
  image: string;
  heading?: string;
  text?: string;
  duration?: number; // duration of slide in seconds
}

export interface WebStory {
  id: string;
  title: string;
  coverImage: string;
  description: string;
  publisher?: string;
  publisherLogo?: string;
  publishedDate?: string;
  pages?: WebStoryPage[];
  views?: number;
  likes?: number;
  slug?: string;
}

export interface Comment {
  id: string;
  postId: string;
  authorName: string;
  authorAvatar: string;
  content: string;
  createdAt: string;
  approved: boolean;
  flagged?: boolean;
  flagReason?: string;
}

export interface Project {
  id: string;
  title: string;
  description: string;
  category: string;
  image: string;
  imageAlt?: string; // Accessible image alternative description
}

export interface Service {
  id: string;
  title: string;
  description: string;
  iconName: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  createdAt: string;
}

export interface AnalyticsSummary {
  totalViews: number;
  totalLikes: number;
  totalPosts: number;
  viewsByDay: { date: string; views: number }[];
  popularCategories: { name: string; count: number }[];
  postsPerformance: { id: string; title: string; views: number; likes: number; readingTime: string }[];
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  url: string;
  description: string;
  createdAt: string;
}
