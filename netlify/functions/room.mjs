import { getDatabase } from "@netlify/database";
import { request } from "../../rooms.js";
export const config = {
  path: "/api/room",
  rateLimit: {
    action: "rate_limit",
    windowLimit: 260,
    windowSize: 60,
    aggregateBy: ["ip"],
  },
};
export default async (req) => {
  if (
    req.method !== "POST" ||
    !req.headers.get("content-type")?.startsWith("application/json")
  )
    return new Response(null, { status: 405 });
  const { sql } = getDatabase();
  const db = {
    async read(code, now) {
      const [row] =
        await sql`SELECT payload FROM game_rooms WHERE code=${code} AND expires_at>now()`;
      return row?.payload;
    },
    async save(r, old, expiry) {
      const json = JSON.stringify(r),
        date = new Date(expiry).toISOString();
      const rows = old
        ? await sql`UPDATE game_rooms SET payload=${json}::jsonb, revision=${r.rev}, expires_at=${date}::timestamptz
            WHERE code=${r.code} AND revision=${old} RETURNING code`
        : await sql`INSERT INTO game_rooms(code,revision,payload,expires_at) VALUES
            (${r.code},1,${json}::jsonb,${date}::timestamptz) ON CONFLICT DO NOTHING RETURNING code`;
      if (!old && Math.random() < 0.05)
        await sql`DELETE FROM game_rooms WHERE expires_at<now()`;
      return rows.length === 1;
    },
  };
  return Response.json(await request(db, await req.text()), {
    headers: { "Cache-Control": "no-store" },
  });
};
