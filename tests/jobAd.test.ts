import { describe, it, expect } from "vitest";
import { JobAdSchema } from "../src/jobAd";

// A complete, valid job ad object. Each test copies it and changes one thing.
const valid = {
  title: "Java Developer",
  company: "Acme",
  seniority: "junior",
  location: "Porto",
  adLanguage: "en",
  yearsRequired: 2,
  mustHave: ["Java", "SQL"],
  niceToHave: ["Docker"],
  keywords: ["Java", "SQL", "Docker"],
  responsibilities: ["Build REST APIs"],
};

//Test suite named 'JobAdSchema'
describe("JobAdSchema", () => {
  //Test 1: Verifies if JobAdSchema accepts a valid object
  it("accepts a valid object", () => {
    expect(JobAdSchema.safeParse(valid).success).toBe(true);
  });

  //Test 2: Verifies if JobAdSchema rejects an object with seniority = 'wizard'
  it("rejects seniority 'wizard'", () => {
    const result = JobAdSchema.safeParse({ ...valid, seniority: "wizard" });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].path).toEqual(["seniority"]);
    }
  });

  //Test 3: Verifies if JobAdSchema rejects an object with a missing 'mustHave' arguments
  it("rejects a missing mustHave list", () => {
    const { mustHave, ...withoutMustHave } = valid;
    const result = JobAdSchema.safeParse(withoutMustHave);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].path).toEqual(["mustHave"]);
    }
  });

  //Test 4: Verifies if JobAdSchema accepts a value of 'null' for nullable arguments
  it("accepts null for things the ad does not state", () => {
    const result = JobAdSchema.safeParse({
      ...valid,
      company: null,
      location: null,
      yearsRequired: null,
    });
    expect(result.success).toBe(true);
  });
});
