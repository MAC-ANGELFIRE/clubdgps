import { db } from "@/db";
import { questions, settings } from "@/db/schema";
import { allRows } from "@/data/bank";
import { sql } from "drizzle-orm";

let seeding: Promise<void> | null = null;
let checkedProcess = false;

/** Garantiza que existan configuración y el banco completo de preguntas sin borrar las existentes (idempotente). */
export async function ensureSeeded() {
  if (checkedProcess) return;
  if (seeding) return seeding;
  seeding = (async () => {
    await db
      .insert(settings)
      .values({ id: 1 })
      .onConflictDoNothing();
    const [{ count }] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(questions);
    const n = Number(count);
    if (n === 0) {
      const chunk = 200;
      for (let i = 0; i < allRows.length; i += chunk) {
        await db.insert(questions).values(allRows.slice(i, i + chunk));
      }
      console.log(`Seed inicial: ${allRows.length} preguntas insertadas`);
    } else if (n < allRows.length) {
      const existing = await db
        .select({
          text: questions.text,
          correct: questions.correct,
          a: questions.optionA,
          b: questions.optionB,
          c: questions.optionC,
        })
        .from(questions);
      const keyOf = (t: string, c: string, a: string, b: string, o: string) =>
        [t.toLowerCase().trim(), c, a, b, o].join("::");
      const have = new Set(existing.map((r) => keyOf(r.text, r.correct, r.a, r.b, r.c)));
      const missing = allRows.filter((r) => !have.has(keyOf(r.text, r.correct, r.optionA, r.optionB, r.optionC)));
      const chunk = 200;
      for (let i = 0; i < missing.length; i += chunk) {
        await db.insert(questions).values(missing.slice(i, i + chunk));
      }
      if (missing.length > 0) {
        console.log(`Seed incremental: +${missing.length} preguntas agregadas`);
      }
    }
    checkedProcess = true;
  })().finally(() => {
    seeding = null;
  });
  return seeding;
}
