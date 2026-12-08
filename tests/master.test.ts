import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { parse, stringify } from "yaml";
import { parseMaster, loadMaster } from "../src/schema";

// Load the sample master CV YAML file and parse it into a JavaScript object
const base = parse(readFileSync("data/sample_master_cv.yaml", "utf8"));

// Helper function to create a modified copy of the base master CV and return it as a YAML string
function withChange(mutate: (m: any) => void): string {
  const copy = structuredClone(base);
  mutate(copy);
  return stringify(copy);
}

// Test suite for the parseMaster function
describe("parseMaster", () => {
  //Test 1: Verifies if parseMaster is able to accept the sample file
  it("stringifies the sample file correctly", () => {
    const master = parseMaster(stringify(base));
    expect(master.profile.name).toBe("Alex Morgan");
  });

  //Test 2: Verifies if parseMaster rejects a file lacks the value of the 'profile.name' argument and indicates where the error is
  it("rejects a file without profile.name and says where", () => {
    const text = withChange((m) => delete m.profile.name);
    expect(() => parseMaster(text)).toThrow("profile.name");
  });

  //Test 3: Verifies if parseMaster rejects a bullet with priority level 9(maxes out at 5)
  it("rejects a bullet with priority 9", () => {
    const text = withChange((m) => (m.experience[0].bullets[0].priority = 9));
    expect(() => parseMaster(text)).toThrow("priority");
  });
});

// Test suite for the loadMaster function
describe("loadMaster", () => {
  //Test 1: Verifies if loadMaster is able to load the sample file
  it("loads the sample file", () => {
    expect(() => loadMaster("data/sample_master_cv.yaml")).not.toThrow();
  });
});
