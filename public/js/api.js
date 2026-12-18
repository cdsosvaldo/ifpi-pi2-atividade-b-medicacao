/**
 * ============================================================
 * CAMADA DE COMUNICAÇÃO
 * ------------------------------------------------------------
 * Único arquivo autorizado a chamar `fetch`. Mesmo padrão do
 * Mini-Prontuário (Semana 01).
 * ============================================================
 */

const MEDICATIONS_URL = "/api/medications";

async function readErrorMessage(response, fallbackMessage) {
  try {
    const body = await response.json();
    if (body && typeof body.error === "string" && body.error.trim()) {
      return body.error;
    }
  } catch {
    // Corpo não é JSON; usa mensagem padrão.
  }
  return fallbackMessage;
}

// PASSO 2 — listar todas as prescrições (com suporte opcional a ?patientName=)
export async function listMedications(patientName = "") {
  const query = patientName.trim()
    ? `?patientName=${encodeURIComponent(patientName.trim())}`
    : "";
  const response = await fetch(`${MEDICATIONS_URL}${query}`);

  if (!response.ok) {
    const message = await readErrorMessage(
      response,
      `Não foi possível carregar as prescrições (HTTP ${response.status})`
    );
    throw new Error(message);
  }

  return response.json();
}

// PASSO 3 — criar uma nova prescrição
export async function createMedication(medication) {
  const response = await fetch(MEDICATIONS_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(medication),
  });

  if (!response.ok) {
    const message = await readErrorMessage(
      response,
      `Não foi possível cadastrar a prescrição (HTTP ${response.status})`
    );
    throw new Error(message);
  }

  return response.json();
}

// PASSO 4 — obter uma prescrição específica por id
export async function getMedication(id) {
  const response = await fetch(`${MEDICATIONS_URL}/${id}`);

  if (response.status === 404) {
    const message = await readErrorMessage(response, "Prescrição não encontrada.");
    throw new Error(message);
  }
  if (!response.ok) {
    const message = await readErrorMessage(
      response,
      `Falha ao buscar prescrição (HTTP ${response.status})`
    );
    throw new Error(message);
  }

  return response.json();
}

// PASSO 5 — remover (suspender) uma prescrição (HTTP 204 sem corpo)
export async function removeMedication(id) {
  const response = await fetch(`${MEDICATIONS_URL}/${id}`, {
    method: "DELETE",
  });

  if (response.status === 204) {
    return;
  }

  if (response.status === 404) {
    const message = await readErrorMessage(response, "Prescrição não encontrada.");
    throw new Error(message);
  }

  const message = await readErrorMessage(
    response,
    `Não foi possível suspender a prescrição (HTTP ${response.status})`
  );
  throw new Error(message);
}
