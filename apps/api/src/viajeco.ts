import type { FastifyInstance } from "fastify";
import { randomUUID } from "node:crypto";
import { z } from "zod";
import { FILE_MIMES, MAX_FILE_BYTES, tripSyncRequestSchema, type TripDoc, type TripSyncResponse } from "@coperoco/shared";
import { requireMember } from "./auth.js";
import { pool } from "./db.js";

const idParam = z.object({ id: z.string().uuid() });

/** Rutas de ViajesCo. Se registran dentro del ámbito autenticado (req.user disponible). */
export async function viajecoRoutes(app: FastifyInstance) {
  // ---------- Sincronización de documentos del viaje ----------
  app.post("/groups/:id/trips/sync", async (req, reply) => {
    const { id } = idParam.parse(req.params);
    const { since, changes } = tripSyncRequestSchema.parse(req.body);
    if (!(await requireMember(req, reply, id))) return;

    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      await client.query("SELECT pg_advisory_xact_lock(hashtextextended($1, 0))", [`trips:${id}`]);

      for (const c of changes) {
        // LWW; un documento no puede cambiar de grupo ni de tipo
        await client.query(
          `INSERT INTO trip_docs (id, group_id, kind, trip_id, data, deleted, updated_at)
           VALUES ($1,$2,$3,$4,$5::jsonb,$6,$7)
           ON CONFLICT (id) DO UPDATE SET
             trip_id = EXCLUDED.trip_id, data = EXCLUDED.data, deleted = EXCLUDED.deleted,
             updated_at = EXCLUDED.updated_at, seq = nextval('trip_docs_seq')
           WHERE trip_docs.group_id = EXCLUDED.group_id AND trip_docs.kind = EXCLUDED.kind AND trip_docs.updated_at < EXCLUDED.updated_at`,
          [c.id, id, c.kind, c.tripId, JSON.stringify(c.data), c.deleted, c.updatedAt],
        );
      }

      const { rows } = await client.query(
        `SELECT id, kind, trip_id AS "tripId", data, deleted, updated_at AS "updatedAt", seq
         FROM trip_docs WHERE group_id = $1 AND (seq > $2 OR id = ANY($3::uuid[])) ORDER BY seq`,
        [id, since, changes.map((c) => c.id)],
      );
      await client.query("COMMIT");

      const cursor = rows.reduce((m, r) => Math.max(m, r.seq as number), since);
      const items = rows.map(({ seq: _seq, ...d }) => d) as TripDoc[];
      const res: TripSyncResponse = { items, cursor };
      return res;
    } catch (e) {
      await client.query("ROLLBACK");
      throw e;
    } finally {
      client.release();
    }
  });

  // ---------- Adjuntos ----------
  // Cuerpo binario crudo; nombre y tipo van en la query.
  app.addContentTypeParser(
    [...FILE_MIMES],
    { parseAs: "buffer", bodyLimit: MAX_FILE_BYTES },
    (_req, body, done) => done(null, body),
  );

  app.post("/groups/:id/trip-files", { bodyLimit: MAX_FILE_BYTES }, async (req, reply) => {
    const { id } = idParam.parse(req.params);
    const { name } = z.object({ name: z.string().trim().min(1).max(200) }).parse(req.query);
    if (!(await requireMember(req, reply, id))) return;
    const mime = (req.headers["content-type"] ?? "").split(";")[0]!.trim();
    const body = req.body;
    if (!(FILE_MIMES as readonly string[]).includes(mime) || !Buffer.isBuffer(body) || body.length === 0)
      return reply.code(415).send({ error: "solo se admiten PDF e imágenes" });
    if (body.length > MAX_FILE_BYTES) return reply.code(413).send({ error: "el archivo supera 5 MB" });
    const fileId = randomUUID();
    await pool.query(
      "INSERT INTO trip_files (id, group_id, name, mime, size, data, created_by) VALUES ($1,$2,$3,$4,$5,$6,$7)",
      [fileId, id, name, mime, body.length, body, req.user.id],
    );
    return { id: fileId, name, mime, size: body.length };
  });

  app.get("/groups/:id/trip-files/:fileId", async (req, reply) => {
    const { id, fileId } = z.object({ id: z.string().uuid(), fileId: z.string().uuid() }).parse(req.params);
    if (!(await requireMember(req, reply, id))) return;
    const { rows } = await pool.query("SELECT mime, data FROM trip_files WHERE id=$1 AND group_id=$2", [fileId, id]);
    if (!rows[0]) return reply.code(404).send({ error: "archivo no encontrado" });
    return reply
      .header("Content-Type", rows[0].mime)
      .header("X-Content-Type-Options", "nosniff")
      .header("Cache-Control", "private, max-age=3600")
      .send(rows[0].data);
  });
}
