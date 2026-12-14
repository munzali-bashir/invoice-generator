function showMessage(text, type) {
  const box = document.querySelector('.message-box');
  box.textContent = text;
  box.className = `message-box show ${type}`;
}

function getFormValues() {
  const values = {};
  document.querySelectorAll('[data-field]').forEach(field => {
    values[field.dataset.field] = field.value.trim();
  });
  values.password = document.querySelector('[data-field="password"]').value;
  values.confirmPassword = document.querySelector('[data-field="confirmPassword"]').value;
  return values;
}

function validateSignUp(values) {
  if (!values.businessName) return 'Enter your business name.';
  if (!values.email.includes('@')) return 'Enter a valid business email.';
  if (values.password.length < 6) return 'Password must be at least 6 characters.';
  if (values.password !== values.confirmPassword) return 'Passwords do not match.';
  return '';
}

async function handleSignUp() {
  const values = getFormValues();
  const problem = validateSignUp(values);
  if (problem) return showMessage(problem, 'error');

  const { data, error } = await supabaseClient.auth.signUp({
    email: values.email,
    password: values.password,
    options: { data: { business_name: values.businessName } }
  });
  if (error) return showMessage(error.message, 'error');

  if (data.session) window.location.href = 'editor.html';
}

document.querySelector('.submit-button').addEventListener('click', handleSignUp);
document.addEventListener('keydown', event => {
  if (event.key === 'Enter') handleSignUp();
});
