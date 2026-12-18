/**
 * ============================================================
 * ESTADO
 * ------------------------------------------------------------
 * Guarda a resposta para "o que a tela precisa mostrar agora?".
 * Não conhece o DOM. Mesmo padrão do Mini-Prontuário.
 * ============================================================
 */

const state = {
  medications: [],
  isLoading: true,
  errorMessage: null,

  selectedId: null,
  selectedDetail: null,
  isLoadingDetail: false,
  detailErrorMessage: null,
};

const listeners = [];

export function subscribe(listener) {
  listeners.push(listener);
}

function notify() {
  const snapshot = getState();
  listeners.forEach((listener) => listener(snapshot));
}

export function getState() {
  return {
    ...state,
    selectedMedication: getSelectedMedication(),
  };
}

/**
 * Derivado: devolve o detalhe carregado pela API ou o registro correspondente da lista.
 */
export function getSelectedMedication() {
  if (state.selectedDetail) return state.selectedDetail;
  if (state.selectedId === null) return null;
  return state.medications.find((m) => m.id === state.selectedId) ?? null;
}

// PASSO 2 — guarda a lista recebida e encerra o loading
export function setMedications(medications) {
  state.medications = medications;
  state.isLoading = false;
  state.errorMessage = null;
  notify();
}

/** Registra uma falha de carregamento da lista. */
export function setError(message) {
  state.errorMessage = message;
  state.isLoading = false;
  notify();
}

// PASSO 3 — acrescenta prescrição ao array de forma imutável
export function addMedication(medication) {
  state.medications = [...state.medications, medication].sort((a, b) => {
    const byDate = a.scheduledAt.localeCompare(b.scheduledAt);
    return byDate !== 0 ? byDate : a.id - b.id;
  });
  notify();
}

// PASSO 4 — seleciona prescrição e inicia carregamento do detalhe via API
export function selectMedication(id) {
  state.selectedId = id;
  state.selectedDetail = null;
  state.isLoadingDetail = true;
  state.detailErrorMessage = null;
  notify();
}

export function setMedicationDetail(medication) {
  state.selectedId = medication.id;
  state.selectedDetail = medication;
  state.isLoadingDetail = false;
  state.detailErrorMessage = null;
  notify();
}

export function clearSelection() {
  state.selectedId = null;
  state.selectedDetail = null;
  state.isLoadingDetail = false;
  state.detailErrorMessage = null;
  notify();
}

/** Registra uma falha ao buscar o detalhe. */
export function setDetailError(message) {
  state.selectedDetail = null;
  state.detailErrorMessage = message;
  state.isLoadingDetail = false;
  notify();
}

// PASSO 5 — remove a prescrição do estado e fecha o painel de detalhe
export function removeMedicationFromState(id) {
  state.medications = state.medications.filter((m) => m.id !== id);
  state.selectedId = null;
  state.selectedDetail = null;
  state.isLoadingDetail = false;
  state.detailErrorMessage = null;
  notify();
}
