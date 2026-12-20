import { describe, expect, it } from "vitest";

/**
 * gigsy-db is shared. Since Dec 2026 the gigsy-analytics console keeps
 * its own tables in this database (its separate gigsy-analytics-db was
 * retired to free a D1 slot): analytics_users,
 * analytics_refresh_tokens, analytics_feedback_reviews, and its own
 * migration tracker analytics_d1_migrations. That repo owns and
 * migrates them; gigsy never reads or writes them.
 *
 * The line between the two apps is the `analytics_` prefix. That repo
 * refuses any migration naming something WITHOUT it; this is the
 * mirror image — no gigsy migration or source file may name anything
 * WITH it, so neither app can create, alter, drop or query the
 * other's tables by accident.
 */
const MIGRATIONS = import.meta.glob("../migrations/*.sql", {
  query: "?raw",
  import: "default",
  eager: true,
}) as Record<string, string>;

const SOURCES = import.meta.glob("../src/**/*.ts", {
  query: "?raw",
  import: "default",
  eager: true,
}) as Record<string, string>;

/** Code only: prose may mention the neighbour's tables by name. */
function sqlCode(sql: string): string {
  return sql.replace(/\/\*[\s\S]*?\*\//g, " ").replace(/--[^\n]*/g, " ");
}
function tsCode(ts: string): string {
  return ts.replace(/\/\*[\s\S]*?\*\//g, " ").replace(/\/\/[^\n]*/g, " ");
}

const PREFIX = /\banalytics_\w+/i;

describe("gigsy-db shared with gigsy-analytics", () => {
  it("checks a non-empty set of files", () => {
    expect(Object.keys(MIGRATIONS).length).toBeGreaterThan(10);
    expect(Object.keys(SOURCES).length).toBeGreaterThan(10);
  });

  it("no gigsy migration names an analytics_ object", () => {
    const offenders = Object.entries(MIGRATIONS)
      .filter(([, sql]) => PREFIX.test(sqlCode(sql)))
      .map(([path]) => path);
    expect(offenders).toEqual([]);
  });

  it("no gigsy source file names an analytics_ object", () => {
    const offenders = Object.entries(SOURCES)
      .filter(([, ts]) => PREFIX.test(tsCode(ts)))
      .map(([path]) => path);
    expect(offenders).toEqual([]);
  });

  it("keeps its migration tracker apart from the console's", () => {
    // Gigsy's own wrangler `d1_migrations` must stay the default name:
    // the console's tracker is analytics_d1_migrations, and both repos
    // number from 0000, so a shared tracker would mark one repo's
    // 0000_init.sql as the other's.
    const sources = Object.values(SOURCES).map(tsCode).join("\n");
    expect(sources).toContain("FROM d1_migrations");
  });
});
