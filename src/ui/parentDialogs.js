// Parent-facing pages. These are real HTML, not canvas, so password managers,
// phone keyboards and screen readers work.

import { loginErrorMessage } from '../services/store.js';

function openDialog(html) {
  const dialog = document.createElement('dialog');
  dialog.className = 'parent-dialog';
  dialog.innerHTML = html;
  document.body.append(dialog);
  dialog.addEventListener('close', () => dialog.remove());
  dialog.showModal();
  return dialog;
}

// Resolves true if the parent accepts, false if they close the page.
export function showParentNotice() {
  return new Promise((resolve) => {
    const dialog = openDialog(`
      <form method="dialog">
        <h2>For parents</h2>
        <p class="note">Placeholder: your terms and conditions for parents go here.</p>
        <div class="terms" tabindex="0">
          <p>Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.</p>
          <p>Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.</p>
          <p>Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur.</p>
        </div>
        <button class="primary" value="accept">Accept</button>
        <button class="link" value="cancel">Back</button>
      </form>`);
    dialog.addEventListener('close', () => resolve(dialog.returnValue === 'accept'));
  });
}

// Resolves to the signed-in user, or null if the parent goes back.
export function showLogin(store) {
  return new Promise((resolve) => {
    let user = null;
    let creating = false;
    const dialog = openDialog(`
      <form>
        <h2></h2>
        <label>Email <input name="email" type="email" autocomplete="username" required></label>
        <label>Password <input name="password" type="password" minlength="6" required></label>
        <p class="error" role="alert"></p>
        <button class="primary" type="submit"></button>
        <button class="link" type="button" data-action="switch"></button>
        <button class="link" type="button" data-action="back">Back</button>
      </form>`);
    const form = dialog.querySelector('form');
    const submit = form.querySelector('.primary');
    const switchMode = form.querySelector('[data-action=switch]');
    const error = form.querySelector('.error');

    const render = () => {
      form.querySelector('h2').textContent = creating ? 'Create a parent account' : 'Parent login';
      submit.textContent = creating ? 'Create account' : 'Log in';
      switchMode.textContent = creating ? 'I have an account' : 'Create an account';
      form.elements.password.autocomplete = creating ? 'new-password' : 'current-password';
      error.textContent = '';
    };
    render();

    switchMode.addEventListener('click', () => {
      creating = !creating;
      render();
    });
    form.querySelector('[data-action=back]').addEventListener('click', () => dialog.close());
    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      submit.disabled = true;
      error.textContent = '';
      try {
        const method = creating ? 'signUp' : 'signIn';
        user = await store[method](form.elements.email.value.trim(), form.elements.password.value);
        dialog.close();
      } catch (problem) {
        console.error(problem);
        error.textContent = loginErrorMessage(problem);
      } finally {
        submit.disabled = false;
      }
    });
    dialog.addEventListener('close', () => resolve(user));
  });
}
