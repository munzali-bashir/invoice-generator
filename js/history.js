let savedInvoices = [];

const templateLabels = {
  essential: "",
  "member-classic": "MEMBER",
  "member-plus": "MEMBER",
  "vip-noir": "VIP",
  "vip-ivory": "VIP",
};

function buildHistoryItem(row) {
  const data = row.data;
  const total = calculateTotals(data).grandTotal;
  const savedOn = new Date(row.created_at).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
  const tier = templateLabels[data.template]
    ? `<div class="history-tier">${templateLabels[data.template]}</div>`
    : "";
  return `
    <div class="history-item">
      <div>
        <div class="history-number">${escapeHtml(data.invoiceNumber)}</div>
        <div class="history-customer">${escapeHtml(data.customerName)}</div>
        <div class="history-date">Saved ${savedOn}</div>
      </div>
      <div class="history-side">
        ${tier}
        <div class="history-total">${formatMoney(total, data.currency)}</div>
        <div class="button button-small button-outline view-button" data-id="${row.id}">View</div>
      </div>
    </div>`;
}

function renderHistory() {
  document.querySelector(".history-list").innerHTML = savedInvoices
    .map(buildHistoryItem)
    .join("");
}

function viewInvoice(id) {
  const row = savedInvoices.find((item) => item.id === id);
  saveInvoice(row.data);
  saveTemplate(row.data.template);
  localStorage.setItem("savedSignature", makeSignature(row.data));
  window.location.href = "preview.html";
}

async function init() {
  const user = await getCurrentUser();
  if (!user) {
    window.location.replace("signin.html");
    return;
  }
  document.querySelector(".history-business").textContent =
    user.user_metadata.business_name;

  const { data, error } = await supabaseClient
    .from("invoices")
    .select("id, data, created_at")
    .order("created_at", { ascending: false });
  if (error) {
    document.querySelector(".history-empty").textContent =
      "Could not load your history, Please check your internet connection";
    return;
  }
  savedInvoices = data;
  renderHistory();

  document.querySelector(".history-list").addEventListener("click", (event) => {
    const button = event.target.closest(".view-button");
    if (button) viewInvoice(button.dataset.id);
  });
}

init();
