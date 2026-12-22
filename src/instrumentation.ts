export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs" && process.env.NEXT_PHASE !== "phase-production-build") {
    if (process.env.NODE_ENV === "production") {
      const { productionEnvironmentProblems } = await import("@/lib/production-env");
      const issues = productionEnvironmentProblems(process.env);
      if (issues.length) throw new Error(`Invalid production environment: ${issues.join("; ")}`);
    }
    const { ensureSchema } = await import("@/db/ensure");
    await ensureSchema();
    const { createDatabaseBackup } = await import("@/db/backup");
    const runBackup = () => { void createDatabaseBackup().catch((error) => console.error("[db-backup] scheduled snapshot failed", error instanceof Error ? error.message : "unknown error")); };
    runBackup();
    const timer = setInterval(runBackup, 24 * 60 * 60 * 1000);
    timer.unref?.();
  }
}
