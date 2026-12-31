import { z } from "zod";

const schema = z.object({
  MONGODB_URI: z.string().regex(/^mongodb(\+srv)?:\/\//),
  MONGODB_DB: z.string().min(1).default("ogahq"),
  AUTH_SECRET: z.string().min(32),
});

/** Read at request time so builds succeed before the database is connected. */
export const env = () => schema.parse(process.env);
