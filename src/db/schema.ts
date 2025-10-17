import { sql } from "drizzle-orm";
import { int, sqliteTable, text } from "drizzle-orm/sqlite-core";
import { v7 as uuid } from "uuid";

export const usersTable = sqliteTable("users_table", {
     id: text()
        .primaryKey()
        .$defaultFn(() => uuid()),
  name: text().notNull(),
  password: text().notNull(),
  email: text().notNull().unique(),
                 
});
export const sessionsTable = sqliteTable("sessions_table", {
    id: text()
        .primaryKey()
        .$defaultFn(() => uuid()),
    user_id: text()
        .references(() => usersTable.id)
        .notNull(),
    created_at: text("created_at")
        .notNull()
        .default(sql`(current_timestamp)`),
    expires_at: text("expires_at").notNull(),
});
export const projectsTable = sqliteTable("projects_table", {
  id: text()
    .$defaultFn(() => uuid())
    .primaryKey(),
  user_id: text()
    .references(() => usersTable.id)
    .notNull(),
  name: text().notNull(),
  description: text().notNull(),
  created_at: text("created_at")
    .notNull()
    .default(sql`(current_timestamp)`), 
});

export const dataTable = sqliteTable("data_table", {
  id: text()
    .primaryKey()
    .$defaultFn(() => uuid()),
  project_id: text()
    .references(() => projectsTable.id)
    .notNull(),
  meta: text({
    mode: "json",
  }),
  content: text({
    mode: "json",
  }).notNull(),
  updated_at: text().notNull(),
  created_at: text("created_at")
    .notNull()
    .default(sql`(current_timestamp)`),
});

