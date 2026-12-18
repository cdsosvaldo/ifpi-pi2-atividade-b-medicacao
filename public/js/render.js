/**
 * ============================================================
 * RENDERIZAÇÃO
 * ------------------------------------------------------------
 * Desenha o estado na tela. Não decide nada. Mesmo padrão do
 * Mini-Prontuário.
 * ============================================================
 */

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function formatDateTime(isoDateTime) {
  const [datePart, timePart] = isoDateTime.split("T");
  const [year, month, day] = datePart.split("-");
  return `${day}/${month}/${year} às ${timePart}`;
}

function medicationCardTemplate(med) {
  return `
    <li class="medication-card" data-medication-id="${med.id}" role="button" tabindex="0">
      <h2 class="medication-card__name">${escapeHtml(med.medicationName)} — ${escapeHtml(med.dosage)}</h2>
      <p class="medication-card__meta">${escapeHtml(med.patientName)}</p>
      <p class="medication-card__meta">${escapeHtml(med.route)} · ${formatDateTime(med.scheduledAt)}</p>
    </li>
  `;
}

function emptyStateTemplate() {
  return `
    <li>
      <div class="empty-state">
        <p class="empty-state__title">Nada por aqui</p>
        <p class="m-0">Nenhuma prescrição cadastrada ainda.</p>
      </div>
    </li>
  `;
}

// PASSO 2 — desenha a lista de prescrições
export function renderMedicationList(medications, container) {
  if (medications.length === 0) {
    container.innerHTML = emptyStateTemplate();
    return;
  }

  container.innerHTML = medications.map(medicationCardTemplate).join("");
}

export function renderCounter(count, container) {
  container.textContent = `${count} prescrição(ões) no painel`;
}

export function renderLoading(container) {
  container.innerHTML = `<li><div class="empty-state"><p class="empty-state__title">Carregando…</p></div></li>`;
}

export function renderError(message, container) {
  container.innerHTML = `<li><div class="empty-state"><p class="empty-state__title">Algo deu errado</p><p class="m-0">${escapeHtml(message)}</p></div></li>`;
}

// PASSO 4 — desenha o painel de detalhe com carregamento, erro 404 e ação "Suspender"
export function renderDetail(state, container) {
  if (state.selectedId === null && !state.detailErrorMessage && !state.isLoadingDetail) {
    container.hidden = true;
    container.innerHTML = "";
    return;
  }

  container.hidden = false;

  if (state.isLoadingDetail) {
    container.innerHTML = `
      <div class="d-flex justify-content-between align-items-center gap-2">
        <p class="m-0">Carregando detalhes da prescrição…</p>
        <button id="close-detail-button" type="button" class="btn btn-outline-secondary btn-sm">Fechar</button>
      </div>
    `;
    return;
  }

  if (state.detailErrorMessage) {
    container.innerHTML = `
      <div class="d-flex justify-content-between align-items-start gap-3">
        <div>
          <h2 class="h5 mb-1 text-danger">Não foi possível abrir a prescrição</h2>
          <p class="m-0">${escapeHtml(state.detailErrorMessage)}</p>
        </div>
        <button id="close-detail-button" type="button" class="btn btn-outline-secondary btn-sm">Fechar</button>
      </div>
    `;
    return;
  }

  const med = state.selectedDetail;
  if (!med) {
    container.hidden = true;
    container.innerHTML = "";
    return;
  }

  const notesHtml = med.notes
    ? `<p class="mb-3"><strong>Observações:</strong> ${escapeHtml(med.notes)}</p>`
    : `<p class="mb-3 text-muted"><em>Sem observações adicionais.</em></p>`;

  container.innerHTML = `
    <div class="d-flex justify-content-between align-items-start gap-2 mb-3">
      <div>
        <h2 class="h5 mb-1">${escapeHtml(med.medicationName)} — ${escapeHtml(med.dosage)}</h2>
        <p class="text-muted small m-0">Prescrição #${med.id}</p>
      </div>
      <button id="close-detail-button" type="button" class="btn btn-outline-secondary btn-sm">Fechar</button>
    </div>

    <p class="mb-1"><strong>Paciente:</strong> ${escapeHtml(med.patientName)}</p>
    <p class="mb-1"><strong>Via:</strong> ${escapeHtml(med.route)}</p>
    <p class="mb-2"><strong>Horário previsto:</strong> ${formatDateTime(med.scheduledAt)}</p>
    ${notesHtml}

    <button id="remove-button" type="button" class="btn btn-danger btn-sm">
      Suspender prescrição
    </button>
  `;
}
