import { z } from "zod";

const text = z.string().nullish();

const apifyDateSchema = z
  .object({
    month: text,
    year: z.number().int().nullish(),
    text: text,
  })
  .nullish();

const apifyExperienceSchema = z.object({
  position: text,
  companyName: text,
  companyLinkedinUrl: text,
  location: text,
  description: text,
  startDate: apifyDateSchema,
  endDate: apifyDateSchema,
});

const apifyEducationSchema = z.object({
  schoolName: text,
  degree: text,
  fieldOfStudy: text,
  startDate: apifyDateSchema,
  endDate: apifyDateSchema,
});

export const apifyProfileSchema = z.object({
  publicIdentifier: z.string().min(1),
  linkedinUrl: z.string().min(1),
  firstName: text,
  lastName: text,
  headline: text,
  about: text,
  photo: text,
  profilePicture: z.object({ url: text }).nullish(),
  location: z.object({ linkedinText: text }).nullish(),
  experience: z.array(apifyExperienceSchema).nullish(),
  education: z.array(apifyEducationSchema).nullish(),
  skills: z.array(z.object({ name: text })).nullish(),
});

export type ApifyDate = z.infer<typeof apifyDateSchema>;
export type ApifyExperience = z.infer<typeof apifyExperienceSchema>;
export type ApifyEducation = z.infer<typeof apifyEducationSchema>;
export type ApifyProfile = z.infer<typeof apifyProfileSchema>;
