export type SkillCategory = 'Mobile' | 'Web' | 'State Management' | 'Backend' | 'Architecture' | 'APIs' | 'Tools' | 'Languages' | 'Database';
export type SkillLevel = 'Intermediate' | 'Advanced' | 'Expert';

export interface Skill {
  id: string;
  name: string;
  category: SkillCategory;
  level: SkillLevel;
  order: number;
}
