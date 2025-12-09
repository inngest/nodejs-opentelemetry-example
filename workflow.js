import { Inngest } from "inngest";
import { extendedTracesMiddleware } from "inngest/experimental";
import { trace } from "@opentelemetry/api";

export const inngest = new Inngest({
  id: "nodejs-open-telemetry-example",
  name: "NodeJS Open Telemetry Example",
  middleware: [extendedTracesMiddleware()],
});

export const userOnboarding = inngest.createFunction(
  { id: "user-onboarding" },
  { event: "user.onboarding" },
  async ({ event, step }) => {
    const tracer = trace.getTracer("workflow");

    await step.run("create-user", async () => {
      const span = tracer.startSpan("create-user");
      span.setAttributes({ ...event.data });

      await fetch("https://api.restful-api.dev/objects");

      span.end();
    });

    await step.run("send-welcome-email", async () => {});
  }
);
