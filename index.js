// Import the tracing setup FIRST - must be before any other imports
import "./tracing.js";

import express from "express";
import { serve } from "inngest/express";
import { trace } from "@opentelemetry/api";

import { inngest, userOnboarding } from "./workflow.js";

const app = express();
const port = 3000;

// Middleware to parse JSON bodies
app.use(express.json());

app.use(
  // Expose the middleware on our recommended path at `/api/inngest`.
  "/api/inngest",
  serve({ client: inngest, functions: [userOnboarding] })
);

// User creation route
app.post("/users", async (req, res) => {
  const { name, email } = req.body;
  console.log(`Creating user: ${name}, ${email}`);

  const tracer = trace.getTracer("user-api");
  const span = tracer.startSpan("create-user", {
    attributes: { "user.name": name, "user.email": email },
  });

  try {
    await fetch("https://api.restful-api.dev/objects");

    await inngest.send({
      name: "user.onboarding",
      data: {
        name: name,
        email: email,
      },
    });
    span.end();
    res.status(201).send({ message: "User created successfully" });
  } catch (error) {
    span.recordException(error);
    span.end();
    res.status(500).send({ message: "Error creating user" });
  }
});

// Example: Create a new user
// curl -X POST http://localhost:3000/users -H "Content-Type: application/json" -d '{"name": "John Doe", "email": "john.doe@example.com"}'

app.listen(port, () => {
  console.log(`User API listening at http://localhost:${port}`);
});
