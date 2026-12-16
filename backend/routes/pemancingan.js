import { createConnection } from "../database/db.js";

export default async function pemancinganRoutes(fastify, options) {
  fastify.get("/", async () => {
    const conn = await createConnection();
    try {
      const [rows] = await conn.execute(
        "SELECT * FROM pemancingan"
      );
      return rows;
    } finally {
      await conn.end();
    }
  });
}
