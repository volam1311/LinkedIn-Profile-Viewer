export type Experience = {
  title: string | null;
  company: string | null;
  companyUrl: string | null;
  startDate: string | null;
  endDate: string | null;
  isCurrent: boolean;
  location: string | null;
  description: string | null;
};

export type Education = {
  school: string | null;
  degree: string | null;
  field: string | null;
  startDate: string | null;
  endDate: string | null;
};

export type Profile = {
  slug: string;
  linkedinUrl: string;
  name: string | null;
  headline: string | null;
  photoUrl: string | null;
  location: string | null;
  about: string | null;
  experience: Experience[];
  education: Education[];
  skills: string[];
};
