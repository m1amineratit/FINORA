import {sqliteTable,text,integer} from 'drizzle-orm/sqlite-core';
export const aiCache=sqliteTable('ai_cache',{
  key:text('key').primaryKey(),content:text('content'),status:text('status').notNull(),
  leaseUntil:integer('lease_until').notNull().default(0),retryAfter:integer('retry_after').notNull().default(0),
  attempts:integer('attempts').notNull().default(0),updatedAt:integer('updated_at').notNull()
});
