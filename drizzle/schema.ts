import {
  int,
  json,
  mysqlEnum,
  mysqlTable,
  text,
  timestamp,
  varchar,
} from "drizzle-orm/mysql-core";

export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});
export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

// A versioned aggregate stores a learner's profile, assessment, personalized
// roadmap progress, saved resources, project portfolio, and resume draft.
// Ownership is always derived from a validated session, never a client user id.
export const studentWorkspaces = mysqlTable("student_workspaces", {
  userId: int("userId")
    .primaryKey()
    .references(() => users.id, { onDelete: "cascade" }),
  state: json("state").notNull(),
  version: int("version").default(1).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

// Extensible reviewed catalog. Curated starter resources live in source control;
// this table can hold reviewed courses, projects and real opportunity records.
export const careerResources = mysqlTable("career_resources", {
  id: varchar("id", { length: 100 }).primaryKey(),
  kind: mysqlEnum("kind", [
    "course",
    "project",
    "hackathon",
    "internship",
    "job",
  ]).notNull(),
  title: varchar("title", { length: 220 }).notNull(),
  sourceUrl: text("sourceUrl"),
  verification: mysqlEnum("verification", [
    "source_directory",
    "recommendation",
    "verified_listing",
    "demo",
  ]).notNull(),
  details: json("details").notNull(),
  checkedAt: timestamp("checkedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});
