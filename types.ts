
export type Category = 'open' | 'super';
export type DurationUnit = 'minutes' | 'hours' | 'days' | 'months';
export type View = 'home' | 'super-giant' | 'novels' | 'notifications' | 'admin' | 'about-us' | 'privacy-policy' | 'forum' | 'post-view' | 'posts-list' | 'search' | 'season-view';

export interface SubscriptionPlan {
  id: string;
  name: string;
  price: number;
  whatsapp: string;
  duration: number;
  unit: DurationUnit;
  createdAt: number;
}

export interface UserState {
  id: string;
  name: string;
  photoUrl: string;
  isSubscribed: boolean;
  subscriptionType?: string;
  subscriptionEndDate?: number;
  createdAt?: number;
  isMuted?: boolean;
  isBanned?: boolean;
}

export interface Season {
  id: string;
  title: string;
  description: string;
  thumbnailUrl: string;
  category: Category;
  videoIds: string[];
  createdAt: number;
}

export interface Video {
  id: string;
  title: string;
  description: string;
  thumbnailUrl: string;
  videoUrl: string; 
  sourceUrl?: string;
  category: Category;
  createdAt: number;
  allowDownload?: boolean;
}

export interface Book {
  id: string;
  title: string;
  description: string;
  thumbnailUrl: string;
  bookUrl: string; 
  sourceUrl?: string;
  category: Category;
  createdAt: number;
  allowDownload?: boolean;
}

export interface ForumMessage {
  id: string;
  userId: string;
  userName: string;
  userPhoto: string;
  text?: string;
  fileUrl?: string;
  fileType?: 'image' | 'video' | 'audio' | 'file';
  timestamp: number;
  isAdmin?: boolean;
  replyTo?: {
    id: string;
    userName: string;
    text: string;
  };
}

export interface Post {
  id: string;
  title: string;
  content: string;
  images: string[]; // Up to 30 images
  sourceUrl?: string;
  timestamp: number;
  adminName: string;
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  imageUrl?: string;
  targetId: string;
  targetType: 'video' | 'book' | 'post' | 'comment';
  timestamp: number;
  isRead?: boolean;
}

export interface Comment {
  id: string;
  mediaId: string;
  mediaTitle: string;
  userId: string;
  userName: string;
  userPhoto: string;
  text: string;
  timestamp: number;
  replyText?: string;
}
