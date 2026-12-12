const messageBox = document.getElementById('messageBox');

const showMessage = (message, isError = false) => {
  messageBox.textContent = message;
  messageBox.className = isError ? 'message error' : 'message';

  setTimeout(() => {
    messageBox.className = 'message hidden';
  }, 3500);
};

redirectIfLoggedIn();

const loginForm = document.getElementById('loginForm');
if (loginForm) {
  loginForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    try {
      await apiRequest('/auth/login', {
        method: 'POST',
        body: JSON.stringify({
          email: document.getElementById('email').value.trim(),
          password: document.getElementById('password').value,
        }),
      });

      window.location.href = 'dashboard.html';
    } catch (error) {
      showMessage(error.message, true);
    }
  });
}

const signupForm = document.getElementById('signupForm');
if (signupForm) {
  const roleSelect = document.getElementById('role');
  const rollNoGroup = document.getElementById('rollNoGroup');
  const rollNoInput = document.getElementById('rollNo');

  const toggleRollNo = () => {
    const isStudent = roleSelect.value === 'student';
    rollNoGroup.classList.toggle('hidden', !isStudent);
    rollNoInput.required = isStudent;
  };

  roleSelect.addEventListener('change', toggleRollNo);
  toggleRollNo();

  signupForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    try {
      await apiRequest('/auth/signup', {
        method: 'POST',
        body: JSON.stringify({
          name: document.getElementById('name').value.trim(),
          email: document.getElementById('email').value.trim(),
          password: document.getElementById('password').value,
          role: roleSelect.value,
          roll_no: rollNoInput.value.trim() || undefined,
        }),
      });

      window.location.href = 'dashboard.html';
    } catch (error) {
      showMessage(error.message, true);
    }
  });
}
