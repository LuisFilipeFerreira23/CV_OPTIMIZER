import type { ZodType } from "zod";

//We define FetchFn, which will be a type of the global fetch function
type FetchFn = typeof fetch;

//We create an interface to describe the shape of an object
export interface ChatJsonOptions<T> {
  model: string; // Ollama model name
  system: string; // system prompt for the model
  user: string; // user prompt for the model
  schema: ZodType<T>; // Schema for validating the answer
  jsonSchema: object; // json schema for telling Ollama the shape
  fetchFn?: FetchFn; // injected so tests can fake it
  retries?: number; // default = 2
  baseUrl?: string; // http://localhost:11434
}

//We define a async function to receive the previous interface and return a promise
export async function chatJson<T>(o: ChatJsonOptions<T>): Promise<T> {
  //We define what each value will carry and their default in case the value is 'null' or 'undefined'
  const fetchFn = o.fetchFn ?? fetch;
  const retries = o.retries ?? 2;
  const baseUrl = o.baseUrl ?? "http://localhost:11434";

  //We define a variable to store the last error
  let lastError: unknown;

  //We define a body object that ollama expects
  const body = {
    //The model in question
    model: o.model,
    //One complete answer
    stream: false,
    //Skip Qwen3's reasoning step
    think: false,
    //The Json schema that forces the shape
    format: o.jsonSchema,
    //Allow repeatable answers and define a context of 8k~ tokens
    options: { temperature: 0, num_ctx: 8192 },
    //The system and user prompts
    messages: [
      { role: "system", content: o.system },
      { role: "user", content: o.user },
    ],
  };

  //We make a for loop for every retry + 1
  for (let i = 0; i <= retries; i++) {
    //We execute our custom fetch function, passing the url, method, headers, and body while storing the response to come
    const res = await fetchFn(`${baseUrl}/api/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    //If the respond does not have a valid code(200-299 status code)
    if (!res.ok) {
      const text = await res.text();
      throw new Error(`HTTP ${res.status}: ${text}`);
    }

    // We turn the response from json to a parsed JS value(An object)
    const data = await res.json();

    //We make a try catch to the parse the content into JSON and return the parsed text into an object 'o.schema.parse()' then validates it against the zod schema
    //And returns it typed as T.
    //o.schema is the validator
    try {
      //data.message.content is the model's response(JSON) and need to be parsed
      const parsed = JSON.parse(data.message.content);
      return o.schema.parse(parsed);
    } catch (error) {
      //In case we get an error, we save it to the 'lastError' variable
      lastError = error;
    }
  }

  //If every response is a bad answer, we throw an error mentioning how many tries it took and the last error message
  throw new Error(`Failed after ${retries + 1} attempts: ${lastError}`);
}
