
export interface Project {
  id: number;
  title: string;
  description: string;
  category: 'Python/Machine Learning' | 'LLM' | 'Excel' | 'Tableau' | 'Power BI' | 'SQL' | 'All';
  tags: string[];
  imageUrl: string;
  githubUrl?: string;
  demoUrl?: string;
  demoLabel?: string; // e.g., "View Tableau" or "View Spreadsheet"
}

export type PortfolioTrack = 'all' | 'analyst' | 'scientist';

export interface Skill {
  name: string;
  category: 'Core' | 'Tools' | 'Analysis';
}

export interface SocialLink {
  name: string;
  url: string;
  icon: string;
}

export interface Education {
  id: number;
  degree: string;
  institution: string;
  period: string;
  description: string;
}

export interface BlogPost {
  id: number;
  title: string;
  excerpt: string;
  date: string;
  readTime: string;
  imageUrl: string;
  url: string; // Link to Medium/Dev.to or internal
}