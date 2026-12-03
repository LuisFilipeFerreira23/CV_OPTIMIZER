import { z } from "zod";
import { parse } from "yaml";
import { readFileSync } from "node:fs";

// Define the schema for the master CV using Zod

// Define the object schema for a bullet point
const Bullet = z.object({
  id: z.string(),
  text: z.string(),
  tags: z.array(z.string()),
  priority: z.number().int().min(1).max(5),
  note: z.string().optional(),
});

// Define the object schema for an experience
const Experience = z
  .object({
    id: z.string(),
    role: z.string(),
    role_note: z.string().optional(),
    organization: z.string(),
    location: z.string().optional(),
    start: z.coerce.string(),
    end: z.coerce.string(),
    type: z.string().optional(),
    client: z.string().optional(),
    status_of_work: z.string().optional(),
    stack: z.array(z.string()).optional(),
    bullets: z.array(Bullet).min(1),
  })
  .loose();

// Define the object schema for a project
const Project = z
  .object({
    id: z.string(),
    name: z.string(),
    team: z.string(),
    project_description: z.string().optional(),
    my_role: z.string().optional(),
    status: z.string().optional(),
    allowed_verbs: z.array(z.string()).optional(),
    forbidden_verbs: z.array(z.string()).optional(),
    stack_planned: z.array(z.string()).optional(),
    stack_used_so_far: z.array(z.string()).optional(),
    include_in_cv: z.boolean().optional(),
    include_when: z.string().optional(),
    library_note: z.string().optional(),
    confirmed_status: z.string().optional(),
    stack: z.array(z.string()).optional(),
    repo: z.string().optional(),
    bullets: z.array(Bullet).min(1),
    not_yet_built: z.array(z.string()).optional(),
  })
  .loose();

// Define the object schema for a skill
const Skill = z.object({
  name: z.string(),
  level: z.coerce.string(),
  note: z.coerce.string().optional(),
});

// Define the object schema for a profile
const Profile = z.object({
  name: z.string(),
  location: z.string(),
  email: z.coerce.string(),
  phone: z.coerce.string(),
  github: z.string(),
  linkedin: z.string(),
  work_model_preference: z.string(),
  driving_licence: z.string(),
  interests: z.array(z.string()),
  show_interests_by_default: z.boolean(),
});

// Define the object schema for the master CV
export const MasterSchema = z
  .object({
    meta: z.object({
      schema_version: z.number(),
      last_reviewed: z.coerce.string(),
      max_pages: z.number(),
      page_size: z.string(),
    }),
    tag_vocabulary: z.array(z.string()),
    profile: Profile,
    headlines: z.array(
      z.object({
        id: z.string(),
        text: z.string(),
        tags: z.array(z.string()),
      }),
    ),
    summaries: z.array(
      z.object({
        id: z.string(),
        text: z.string(),
        tags: z.array(z.string()),
        note: z.string().optional(),
      }),
    ),
    experience: z.array(Experience),
    projects: z.array(Project),
    education: z.array(
      z
        .object({
          id: z.string(),
          degree: z.string(),
          institution: z.string(),
          start: z.coerce.string(),
          end: z.coerce.string(),
        })
        .loose(),
    ),
    skills: z.record(z.string(), z.array(Skill)),
    languages_spoken: z.array(
      z.object({
        name: z.string(),
        level: z.string(),
        cefr: z.string().optional(),
      }),
    ),
    certifications: z.object({
      held: z.array(z.string()),
      planned: z.array(z.string()),
    }),
    fact_registry: z.object({
      numbers_allowed: z.array(
        z.object({
          value: z.number(),
          about: z.string(),
        }),
      ),
      employers_allowed: z.array(z.string()),
    }),
    do_not_claim: z.array(z.string()),
  })
  .loose();

//Export the type of the master CV
export type Master = z.infer<typeof MasterSchema>;

//Function to parse the master CV from a YAML string and validate it against the schema
export function parseMaster(text: string): Master {
  // Define a variable to hold the parsed YAML data
  let parsed: unknown;

  // Try to parse the YAML string and catch any errors
  try {
    parsed = parse(text);
  } catch (error) {
    throw new Error(
      `YAML: ${error instanceof Error ? error.message : "Invalid YAML"}`,
    );
  }

  // Validate the parsed data against the MasterSchema
  const result = MasterSchema.safeParse(parsed);

  // If the validation fails, throw an error with the issues
  if (!result.success) {
    const issues = result.error.issues
      .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
      .join("\n");
    throw new Error(issues);
  }
  // If the validation succeeds, return the validated data
  return result.data;
}

// Function to load the master CV from a YAML file and validate it against the schema
export function loadMaster(path: string): Master {
  const text = readFileSync(path, "utf8");
  return parseMaster(text);
}
