import { productionEnvironmentProblems } from "@/lib/production-env";

/** Validate deployment settings at server runtime, while keeping builds secret-independent. */
export async function register() {
  if (process.env.NODE_ENV !== "production" || process.env.NEXT_PHASE === "phase-production-build") return;

  const problems = productionEnvironmentProblems(process.env);
  if (problems.length) {
    throw new Error(
      `Production startup blocked by deployment configuration:\n- ${problems.join("\n- ")}\n` +
      "Set or correct these variables in the Render service Environment settings, then redeploy. " +
      "Do not paste secret values into logs or source control.",
    );
  }
}
