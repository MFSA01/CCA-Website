
export type UserRole = 'admin' | 'member' | 'guest';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  foto?: string; // Standardized to 'foto'
  created_at?: string;
}

export interface AuthResponse {
  access_token: string;
  token_type: string;
  user: User;
}

export interface Service {
  id: string;
  title: string;
  description: string;
  iconName: 'Code' | 'Database' | 'Palette' | 'Video' | 'Layout' | 'BarChart';
}

export interface Course {
  id: string;
  title: string;
  category: 'Web Dev' | 'Data Science' | 'Multimedia';
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  duration: string;
  price: string;
  image: string; // Keep 'image' for course thumbnails
  description: string;
  totalLessons?: number;
  completedLessons?: number;
  lastAccessed?: string;
}

// Quiz Types
export interface QuizOption {
  id: number;
  text: string;
}

export interface QuizQuestion {
  id: number;
  question: string;
  options: QuizOption[];
  correctOptionId: number;
}

export interface QuizContent {
  questions: QuizQuestion[];
  passingScore: number;
}

export interface Lesson {
  id: string;
  title: string;
  type: 'text' | 'video' | 'quiz';
  content: string | QuizContent;
  duration: string; 
  isCompleted: boolean;
}

export interface Module {
  id: string;
  title: string;
  lessons: Lesson[];
}

export interface CourseDetail extends Course {
  modules: Module[];
}

export interface Slide {
  id: number;
  title: string;
  subtitle: string;
  image: string;
  ctaText: string;
  ctaLink: string;
}

export interface Testimonial {
  id: number;
  name: string;
  role: string;
  content: string;
  foto: string; // Standardized to 'foto'
}
