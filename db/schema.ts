import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';

export const portfolioContent = sqliteTable('portfolio_content', {
  key: text('key').primaryKey().notNull(),
  revision: integer('revision').notNull(),
  payload: text('payload').notNull(),
});
