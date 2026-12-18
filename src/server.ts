/**
 * ============================================================
 * Painel de Medicacao - Servidor HTTP
 * ============================================================
 * CRUD completo (C-R-R-D) em um unico arquivo com Express 5
 * e SQLite (better-sqlite3), 100% SQL parametrizado.
 */
import express from "express";
import { db } from "./database";

const app = express();
const PORT = 3000;

interface MedicationRow {
  id: number;
  patient_name: string;
  medication_name: string;
  dosage: string;
  route: string;
  scheduled_at: string;
  notes: string | null;
}

interface MedicationOrder {
  id: number;
  patientName: string;
  medicationName: string;
  dosage: string;
  route: string;
  scheduledAt: string;
  notes: string | null;
}

const VALID_ROUTES = new Set(["Oral", "Intravenosa", "Intramuscular"]);

function toMedicationJson(row: MedicationRow): MedicationOrder {
  return {
    id: row.id,
    patientName: row.patient_name,
    medicationName: row.medication_name,
    dosage: row.dosage,
    route: row.route,
    scheduledAt: row.scheduled_at,
    notes: row.notes,
  };
}

function isBlank(value: unknown): boolean {
  return typeof value !== "string" || value.trim().length === 0;
}

function isValidIsoDateTime(value: unknown): value is string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value)) {
    return false;
  }
  const [datePart, timePart] = value.split("T");
  if (!datePart || !timePart) {
    return false;
  }
  const [yearStr, monthStr, dayStr] = datePart.split("-");
  const [hourStr, minuteStr] = timePart.split(":");
  const year = Number(yearStr);
  const month = Number(monthStr);
  const day = Number(dayStr);
  const hour = Number(hourStr);
  const minute = Number(minuteStr);

  if (month < 1 || month > 12 || day < 1 || day > 31 || hour < 0 || hour > 23 || minute < 0 || minute > 59) {
    return false;
  }

  const probe = new Date(Date.UTC(year, month - 1, day));
  return (
    probe.getUTCFullYear() === year &&
    probe.getUTCMonth() === month - 1 &&
    probe.getUTCDate() === day
  );
}

function validateMedicationInput(body: unknown): string | null {
  if (!body || typeof body !== "object") {
    return "Corpo da requisição inválido.";
  }

  const input = body as Record<string, unknown>;

  if (isBlank(input.patientName)) {
    return "O nome do paciente (patientName) é obrigatório.";
  }
  if (isBlank(input.medicationName)) {
    return "O nome do medicamento (medicationName) é obrigatório.";
  }
  if (isBlank(input.dosage)) {
    return "A dosagem (dosage) é obrigatória.";
  }
  if (typeof input.route !== "string" || !VALID_ROUTES.has(input.route.trim())) {
    return "A via (route) deve ser Oral, Intravenosa ou Intramuscular.";
  }
  if (!isValidIsoDateTime(input.scheduledAt)) {
    return "O horário previsto (scheduledAt) deve estar no formato AAAA-MM-DDTHH:MM.";
  }
  if (input.notes !== undefined && input.notes !== null && typeof input.notes !== "string") {
    return "O campo observações (notes) deve ser texto.";
  }

  return null;
}

app.use(express.json());
app.use(express.static("public"));

app.get("/api/health", (_request, response) => {
  response.json({ status: "ok" });
});

// ============================================================
// PASSO 1 — GET /api/medications (+ Bônus 1: ?patientName=...)
// ============================================================
app.get("/api/medications", (request, response) => {
  const patientNameQuery =
    typeof request.query.patientName === "string" ? request.query.patientName.trim() : "";

  const rows = patientNameQuery
    ? (db
        .prepare(
          `SELECT id, patient_name, medication_name, dosage,
                  route, scheduled_at, notes
             FROM medication_orders
            WHERE patient_name LIKE ?
            ORDER BY scheduled_at ASC, id ASC`
        )
        .all(`%${patientNameQuery}%`) as MedicationRow[])
    : (db
        .prepare(
          `SELECT id, patient_name, medication_name, dosage,
                  route, scheduled_at, notes
             FROM medication_orders
            ORDER BY scheduled_at ASC, id ASC`
        )
        .all() as MedicationRow[]);

  response.status(200).json(rows.map(toMedicationJson));
});

// ============================================================
// PASSO 3 — POST /api/medications
// ============================================================
app.post("/api/medications", (request, response) => {
  const problem = validateMedicationInput(request.body);
  if (problem) {
    response.status(400).json({ error: problem });
    return;
  }

  const body = request.body as Record<string, string | null | undefined>;
  const patientName = body.patientName!.trim();
  const medicationName = body.medicationName!.trim();
  const dosage = body.dosage!.trim();
  const route = body.route!.trim();
  const scheduledAt = body.scheduledAt!;
  const notes = isBlank(body.notes) ? null : body.notes!.trim();

  const result = db
    .prepare(
      `INSERT INTO medication_orders
         (patient_name, medication_name, dosage, route, scheduled_at, notes)
       VALUES (?, ?, ?, ?, ?, ?)`
    )
    .run(patientName, medicationName, dosage, route, scheduledAt, notes);

  const created = db
    .prepare(
      `SELECT id, patient_name, medication_name, dosage,
              route, scheduled_at, notes
         FROM medication_orders
        WHERE id = ?`
    )
    .get(Number(result.lastInsertRowid)) as MedicationRow;

  response.status(201).json(toMedicationJson(created));
});

// ============================================================
// PASSO 4 — GET /api/medications/:id
// ============================================================
app.get("/api/medications/:id", (request, response) => {
  const row = db
    .prepare(
      `SELECT id, patient_name, medication_name, dosage,
              route, scheduled_at, notes
         FROM medication_orders
        WHERE id = ?`
    )
    .get(request.params.id) as MedicationRow | undefined;

  if (!row) {
    response.status(404).json({ error: "Prescrição não encontrada." });
    return;
  }

  response.status(200).json(toMedicationJson(row));
});

// ============================================================
// PASSO 5 — DELETE /api/medications/:id
// ============================================================
app.delete("/api/medications/:id", (request, response) => {
  const existing = db
    .prepare("SELECT id FROM medication_orders WHERE id = ?")
    .get(request.params.id);

  if (!existing) {
    response.status(404).json({ error: "Prescrição não encontrada." });
    return;
  }

  db.prepare("DELETE FROM medication_orders WHERE id = ?").run(request.params.id);

  response.status(204).send();
});

app.listen(PORT, () => {
  console.log(`Painel de Medicacao no ar em http://localhost:${PORT}`);
});
