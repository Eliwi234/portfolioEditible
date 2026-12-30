export interface Experience {
  id: string;
  company: string;
  role: string;
  type: 'fulltime' | 'freelance' | 'internship' | 'volunteer';
  startDate: string;
  endDate?: string;
  description: string[];
  techUsed: string[];
  order: number;
}
