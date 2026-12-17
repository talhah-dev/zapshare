import {
  pgTable,
  uuid,
  text,
  integer,
  boolean,
  bigint,
  timestamp,
  index,
} from "drizzle-orm/pg-core";

export const textMessages = pgTable(
  "text_messages",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    content: text("content").notNull(),
    charCount: integer("char_count").notNull().default(0),
    wordCount: integer("word_count").notNull().default(0),
    isPinned: boolean("is_pinned").notNull().default(false),
    roomCode: text("room_code").notNull().default("public"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("idx_text_messages_room_code").on(table.roomCode),
    index("idx_text_messages_room_created").on(table.roomCode, table.createdAt),
  ]
);

export const sharedFiles = pgTable(
  "shared_files",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    name: text("name").notNull(),
    size: bigint("size", { mode: "number" }).notNull(),
    formattedSize: text("formatted_size").notNull(),
    type: text("type").notNull(),
    category: text("category").notNull().default("other"),
    storagePath: text("storage_path").notNull(),
    publicUrl: text("public_url").notNull(),
    roomCode: text("room_code").notNull().default("public"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("idx_shared_files_room_code").on(table.roomCode),
    index("idx_shared_files_room_created").on(table.roomCode, table.createdAt),
  ]
);

export type TextMessageRow = typeof textMessages.$inferSelect;
export type NewTextMessageRow = typeof textMessages.$inferInsert;
export type SharedFileRow = typeof sharedFiles.$inferSelect;
export type NewSharedFileRow = typeof sharedFiles.$inferInsert;

