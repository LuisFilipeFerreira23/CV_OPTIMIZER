import { z } from "zod";

//We define the Schema for a job ad
export const JobAdSchema = z.object({
  title: z.string(),
  company: z.string().nullable(),
  seniority: z.enum(["intern", "junior", "mid", "senior", "unknown"]),
  location: z.string().nullable(),
  adLanguage: z.enum(["pt", "en", "other"]),
  yearsRequired: z.number().nullable(), //Nullable means the ad doesn't say so the model mustn't guess
  mustHave: z.array(z.string()),
  niceToHave: z.array(z.string()),
  keywords: z.array(z.string()),
  responsibilities: z.array(z.string()),
});

//Export type JobAd
export type JobAd = z.infer<typeof JobAdSchema>;

//This is the JSON Schema version that goes in Ollama's format field
export const jobAdJSONSchema = z.toJSONSchema(JobAdSchema);
