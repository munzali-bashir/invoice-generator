function showMessage(text, type) {
  const box = document.querySelector('.message-box');
  box.textContent = text;
  box.className = `message-box show ${type}`;
}

async function handleSignIn() {
  const email = document.querySelector('[data-field="email"]').value.trim();
  const password = document.querySelector('[data-field="password"]').value;
  if (!email.includes('@') || !password) return showMessage('Enter your email and password.', 'error');

  const { error } = await supabaseClient.auth.signInWithPassword({ email, password });
  if (error) return showMessage(error.message, 'error');

  window.location.href = 'history.html';
}

document.querySelector('.submit-button').addEventListener('click', handleSignIn);
document.addEventListener('keydown', event => {
  if (event.key === 'Enter') handleSignIn();
});
