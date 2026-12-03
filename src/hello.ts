import { loadMaster } from "./schema";

const master = loadMaster("data/sample_master_cv.yaml");
//Get user name from the master_cv provided
console.log(master.profile.name);

// Fetch request using the 'qwen3.14b' model
const res = await fetch("http://localhost:11434/api/chat", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    model: "qwen3:14b",
    stream: false,
    think: false,
    options: { num_ctx: 8192 },
    messages: [{ role: "user", content: "Reply with the single word: ready" }],
  }),
});

// Receive the data and parse it as JSON
const data = await res.json();

//Log the content from the data
console.log("Model:", data.message.content);
