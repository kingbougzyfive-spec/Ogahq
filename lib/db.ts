import { MongoClient, type Db } from "mongodb";
import { env } from "./env";

const cache = globalThis as unknown as { mongo?: Promise<MongoClient> };

export async function getDb(): Promise<Db> {
  const { MONGODB_URI, MONGODB_DB } = env();
  cache.mongo ??= new MongoClient(MONGODB_URI, { maxPoolSize: 10, serverSelectionTimeoutMS: 5000 })
    .connect()
    .catch((error) => {
      cache.mongo = undefined; // allow a retry on the next request
      throw error;
    });
  return (await cache.mongo).db(MONGODB_DB);
}
