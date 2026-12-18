/**
 * ============================================================
 * ORQUESTRAÇÃO
 * ------------------------------------------------------------
 * evento -> ação -> estado -> render -> tela. Sempre nesse sentido.
 * ============================================================
 */
import {
  listMedications,
  createMedication,
  getMedication,
  removeMedication,
} from "./api.js";
import {
  subscribe,
  getState,
  setMedications,
  setError,
  addMedication,
  selectMedication,
  setMedicationDetail,
  clearSelection,
  setDetailError,
  removeMedicationFromState,
} from "./state.js";
import {
  renderMedicationList,
  renderCounter,
  renderLoading,
  renderError,
  renderDetail,
} from "./render.js";

const medicationListElement = document.querySelector("#medication-list");
const resultCounterElement = document.querySelector("#result-counter");
const detailPanelElement = document.querySelector("#detail-panel");

const patientNameInput = document.querySelector("#patient-name-input");
const medicationNameInput = document.querySelector("#medication-name-input");
const dosageInput = document.querySelector("#dosage-input");
const routeInput = document.querySelector("#route-input");
const scheduledAtInput = document.querySelector("#scheduled-at-input");
const notesInput = document.querySelector("#notes-input");
const saveButton = document.querySelector("#save-button");
const formFeedbackElement = document.querySelector("#form-feedback");

function setFormFeedback(message, type = "") {
  formFeedbackElement.textContent = message;
  formFeedbackElement.className = "med-form__feedback";
  if (type === "error") {
    formFeedbackElement.classList.add("med-form__feedback--error");
  } else if (type === "success") {
    formFeedbackElement.classList.add("med-form__feedback--success");
  }
}

function clearForm() {
  patientNameInput.value = "";
  medicationNameInput.value = "";
  dosageInput.value = "";
  routeInput.value = "Oral";
  scheduledAtInput.value = "";
  notesInput.value = "";
}

/** A única função que desenha a tela inteira. */
function renderApp(state) {
  if (state.errorMessage) {
    renderError(state.errorMessage, medicationListElement);
    resultCounterElement.textContent = "";
    renderDetail(state, detailPanelElement);
    return;
  }
  if (state.isLoading) {
    renderLoading(medicationListElement);
    resultCounterElement.textContent = "";
    renderDetail(state, detailPanelElement);
    return;
  }

  renderMedicationList(state.medications, medicationListElement);
  renderDetail(state, detailPanelElement);
  renderCounter(state.medications.length, resultCounterElement);
}

subscribe(renderApp);

// PASSO 4 — busca detalhe via NOVA chamada à API (pratica path param + 404)
async function openDetail(id) {
  selectMedication(id);
  try {
    const detail = await getMedication(id);
    setMedicationDetail(detail);
  } catch (error) {
    setDetailError(error.message);
  }
}

// PASSO 3 — clique em "Cadastrar prescrição"
saveButton.addEventListener("click", async () => {
  saveButton.disabled = true;
  setFormFeedback("");

  try {
    const created = await createMedication({
      patientName: patientNameInput.value,
      medicationName: medicationNameInput.value,
      dosage: dosageInput.value,
      route: routeInput.value,
      scheduledAt: scheduledAtInput.value,
      notes: notesInput.value,
    });

    addMedication(created);
    clearForm();
    setFormFeedback("Prescrição cadastrada com sucesso.", "success");
  } catch (error) {
    setFormFeedback(error.message, "error");
  } finally {
    saveButton.disabled = false;
  }
});

// PASSO 4 — delegação de evento na lista (clique e teclado)
medicationListElement.addEventListener("click", (event) => {
  const card = event.target.closest("[data-medication-id]");
  if (card) {
    openDetail(Number(card.dataset.medicationId));
  }
});

medicationListElement.addEventListener("keydown", (event) => {
  if (event.key !== "Enter" && event.key !== " ") {
    return;
  }
  const card = event.target.closest("[data-medication-id]");
  if (card) {
    event.preventDefault();
    openDetail(Number(card.dataset.medicationId));
  }
});

// PASSO 4 e 5 — delegação de evento no painel de detalhe ("Fechar" e "Suspender")
detailPanelElement.addEventListener("click", async (event) => {
  if (event.target.id === "close-detail-button") {
    if (window.location.hash) {
      history.pushState(null, "", window.location.pathname);
    }
    clearSelection();
    return;
  }

  if (event.target.id === "remove-button") {
    const button = event.target;
    const state = getState();
    if (state.selectedId === null) {
      return;
    }

    button.disabled = true;
    try {
      await removeMedication(state.selectedId);
      removeMedicationFromState(state.selectedId);
      setFormFeedback("Prescrição suspensa com sucesso.", "success");
    } catch (error) {
      setDetailError(error.message);
    }
  }
});

// Permite testar um ID inexistente pela URL (ex.: #med/9999)
function syncDetailFromHash() {
  const match = window.location.hash.match(/^#med\/(\d+)$/);
  if (match) {
    openDetail(Number(match[1]));
  }
}

window.addEventListener("hashchange", syncDetailFromHash);

// PASSO 2 — carga inicial
async function start() {
  renderApp(getState());

  try {
    const medications = await listMedications();
    setMedications(medications);
    syncDetailFromHash();
  } catch (error) {
    setError(error.message);
  }
}

start();
