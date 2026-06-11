export interface Category {
  _id: string;
  name: string;
  slug: string;
  icon: string;
  color: string;
  description: string;
  sortOrder: number;
  status: string;
  skillCount?: number;
}

export interface SkillBadges {
  chadRecommended?: boolean;
  premium?: boolean;
  official?: boolean;
  isNew?: boolean;
}

export interface Skill {
  _id: string;
  name: string;
  slug: string;
  categoryId: Category | string;
  shortDescription: string;
  longDescription?: string;
  tags?: string[];
  iconUrl?: string;
  icon?: string;
  colorClass?: string;
  cardImageUrl?: string;
  zipFileUrl?: string;
  externalUrl?: string;
  documentationUrl?: string;
  version?: string;
  badges: SkillBadges;
  status: string;
  publishedAt?: string;
  updatedAt?: string;
}

export interface TitaniumApp {
  _id: string;
  name: string;
  slug: string;
  iconUrl?: string;
  icon?: string;
  shortDescription: string;
  longDescription?: string;
  featureTags: string[];
  applicationUrl: string;
  buttonLabel: string;
  accentColor?: string;
}

export interface Pick {
  type: 'skill' | 'app';
  item: Skill | TitaniumApp;
}

export interface HomepageSection {
  key: string;
  title: string;
  enabled: boolean;
  sortOrder: number;
}

export interface HomepagePayload {
  config: {
    sections: HomepageSection[];
    rightSidebar: {
      recentlyAddedEnabled: boolean;
      featuredThisWeekEnabled: boolean;
      chadsPicksEnabled: boolean;
      recentlyAddedLimit: number;
    };
  };
  chadsSkills: Skill[];
  titaniumApps: TitaniumApp[];
  featuredThisWeek: Skill[];
  categories: Category[];
  allSkills: Skill[];
  recentlyAdded: Skill[];
  chadsPicks: Pick[];
}

export interface Paginated<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  pages: number;
}
