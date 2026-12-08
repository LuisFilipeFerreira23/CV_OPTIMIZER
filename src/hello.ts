import { chatJson } from "./ollama";
import { z } from "zod";

// Create a schema with a zod object
const schema = z.object({
  word: z.string(),
});

//Create a request by running chatJson and passing an object with, model, system,user, schema and jsonSchema
//This is a real call to the local model so it need Ollama running
const res = await chatJson({
  model: "qwen3:14b",
  system: "Answer with JSON only.",
  user: "Return the word ready",
  schema,
  jsonSchema: z.toJSONSchema(schema),
});

//Log the result
console.log("result:", res);
