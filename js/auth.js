const libraryLoaded = typeof supabase !== "undefined";
const keysPasted =
  !supabaseUrl.includes("PASTE") && !supabaseKey.includes("PASTE");
const supabaseClient =
  libraryLoaded && keysPasted
    ? supabase.createClient(supabaseUrl, supabaseKey)
    : null;

function showSetupProblem() {
  if (document.querySelector(".setup-banner")) return;
  const banner = document.createElement("div");
  banner.className = "setup-banner";
  banner.textContent = libraryLoaded
    ? "Login is not set up yet. Paste your Supabase URL and key into js/supabase-config.js."
    : "The Supabase library did not load. Check your internet connection and refresh.";
  document.body.prepend(banner);
}

async function getCurrentUser() {
  if (!supabaseClient) {
    showSetupProblem();
    return null;
  }
  const { data } = await supabaseClient.auth.getSession();
  return data.session ? data.session.user : null;
}

async function logOut() {
  if (supabaseClient) await supabaseClient.auth.signOut();
  window.location.href = "index.html";
}

async function renderAuthNav() {
  const nav = document.querySelector(".nav-auth");
  const user = await getCurrentUser();
  if (user) {
    nav.innerHTML = '<a class="nav-auth-link" href="history.html">History</a><div class="nav-auth-link log-out-link">Log out</div>';
    const logOutLink = nav.querySelector(".log-out-link");
    if (logOutLink) logOutLink.addEventListener("click", logOut);
  }
}

renderAuthNav();
