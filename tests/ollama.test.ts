import { describe, it, expect } from "vitest";
import { z } from "zod";
import { chatJson } from "../src/ollama";

//Function to define our own Fetch function
function fakeFetch(answers: Array<string | number>) {
  //Declares and initializes the calls variable at 0 | This will keep track of how many calls were made to the model
  let calls = 0;
  //The fake fetch itself
  const fn = (async () => {
    //Serves answers in order and repeats the last one forever
    const a = answers[Math.min(calls++, answers.length - 1)];
    if (typeof a === "number") return new Response("boom", { status: a });
    return new Response(JSON.stringify({ message: { content: a } }));
  }) as unknown as typeof fetch;

  //Return the fn variable and a callback function to the value of calls
  return { fn, calls: () => calls };
}

//Function to record each fetch
function recordingFetch() {
  //Declares a 'seen' const that will keep track of the url and request made to the model
  const seen: { url: string; init: RequestInit }[] = [];
  //Const fn pushes into 'seen' the url and requests made to the model
  const fn = (async (url: string, init: RequestInit) => {
    seen.push({ url, init });
    //Create a new canned Response
    return new Response(
      JSON.stringify({ message: { content: JSON.stringify({ answer: 1 }) } }),
    );
  }) as unknown as typeof fetch;
  //Return fn and seen
  return { fn, seen };
}

//Defines the object model for Schema
const Schema = z.object({
  answer: z.number(),
});

//Turns Schema into JSON and stores it into 'jsonSchema'
const jsonSchema = z.toJSONSchema(Schema);

//Defines a base body for us to the 'chatJson' function
const base = {
  model: "test-model",
  system: "system prompt",
  user: "user prompt",
  schema: Schema,
  jsonSchema,
};

// Test suite for the chatJson function
describe("chatJson", () => {
  //Test 1: Verifies if chatJson throws an error when the API returns a '500' status code
  it("throws an error when the API call fails", async () => {
    const fake = fakeFetch([500]);
    await expect(chatJson({ ...base, fetchFn: fake.fn })).rejects.toThrow(
      "HTTP 500",
    );
    expect(fake.calls()).toBe(1); // an HTTP error must not be retried
  });

  //Test 2: Verifies if chatJson returns a correct response when the API call succeeds
  it("returns the correct response when the API call succeeds", async () => {
    const fake = fakeFetch([JSON.stringify({ answer: 1 })]);
    const result = await chatJson({ ...base, fetchFn: fake.fn });
    expect(result).toEqual({ answer: 1 });
    expect(fake.calls()).toBe(1);
  });

  //Test 3: Verifies if chatJson has the correct format/shape
  it("checks the request shape", async () => {
    const { fn, seen } = recordingFetch();
    await chatJson({ ...base, fetchFn: fn });
    expect(seen).toHaveLength(1);
    const [request] = seen;
    expect(request.url).toBe("http://localhost:11434/api/chat");
    expect(request.init.method).toBe("POST");
    const body = JSON.parse(request.init.body as string);
    expect(body.model).toBe("test-model");
    expect(body.stream).toBe(false);
    expect(body.think).toBe(false);
    expect(body.format).toEqual(jsonSchema);
    expect(body.options).toEqual({ temperature: 0, num_ctx: 8192 });
    expect(body.messages).toEqual([
      { role: "system", content: "system prompt" },
      { role: "user", content: "user prompt" },
    ]);
  });

  //Test 4: Verifies if chatJson fails once then succeeds on the second attempt
  it("fails once then succeeds on the second attempt", async () => {
    const fake = fakeFetch(["not json", JSON.stringify({ answer: 1 })]);
    const result = await chatJson({ ...base, fetchFn: fake.fn });
    expect(result).toEqual({ answer: 1 });
    expect(fake.calls()).toBe(2);
  });

  //Test 5: Verifies if chatJson throw an error after (retries + 1) attempts when every answer is bad
  it("throws after retries + 1 attempts when every answer is bad", async () => {
    const fake = fakeFetch([JSON.stringify({})]); // valid JSON, fails the schema
    await expect(
      chatJson({ ...base, fetchFn: fake.fn, retries: 2 }),
    ).rejects.toThrow("Failed after 3 attempts");
    expect(fake.calls()).toBe(3);
  });
});
