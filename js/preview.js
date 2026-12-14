const invoiceData = loadInvoice();

function renderInvoicePreview() {
  document.querySelector(".invoice-holder").innerHTML = buildInvoiceHtml(
    invoiceData,
    loadTemplate(),
  );
}

let currentUser = null;

function showSaveStatus(text, type) {
  const box = document.querySelector(".save-status");
  box.textContent = text;
  box.className = `save-status show ${type}`;
}

async function saveToHistory() {
  if (!currentUser) {
    showSaveStatus(
      "You are not signed in, so this invoice was not saved to history.",
      "error",
    );
    return;
  }

  const record = { ...invoiceData, template: loadTemplate() };
  const signature = makeSignature(record);
  if (localStorage.getItem("savedSignature") === signature) {
    showSaveStatus(
      "This invoice is already in your history. Change something to save it again.",
      "ok",
    );
    return;
  }

  const { error } = await supabaseClient
    .from("invoices")
    .insert({ user_id: currentUser.id, data: record });
  if (error) {
    showSaveStatus("Could not save to history: " + error.message, "error");
    return;
  }
  localStorage.setItem("savedSignature", signature);
  showSaveStatus("Saved to your history.", "ok");
}

function downloadInvoice() {
  saveToHistory();
  const originalTitle = document.title;
  document.title = invoiceData.invoiceNumber;
  showToast('Choose "Save as PDF" as the destination');
  window.print();
  document.title = originalTitle;
}

async function init() {
  if (!invoiceData) {
    window.location.replace("editor.html");
    return;
  }
  renderInvoicePreview();
  document
    .querySelector(".download-button")
    .addEventListener("click", downloadInvoice);

  currentUser = await getCurrentUser();
  if (!currentUser) window.location.replace("signup.html");
}

init();
