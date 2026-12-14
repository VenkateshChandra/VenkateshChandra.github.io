/* ===================================================================
   TRENDS FOR SALE (TFS) - CLIENT AUTHENTICATION & CSRF CONTROLLER
   =================================================================== */

let activeCsrfToken = '';

async function fetchCsrfAndSession() {
  try {
    const res = await fetch('../common_php/auth_check.php', { credentials: 'same-origin' });
    if (!res.ok) return null;
    const data = await res.json();
    if (data.csrf_token) {
      activeCsrfToken = data.csrf_token;
      // Inject into any existing form with name="csrf_token"
      document.querySelectorAll('input[name="csrf_token"]').forEach(input => {
        input.value = activeCsrfToken;
      });
    }

    updateNavbarAuthUI(data);
    return data;
  } catch (e) {
    console.debug('Session check bypassed or offline mode active.');
    return null;
  }
}

function updateNavbarAuthUI(sessionData) {
  // Pass to TFS Global Profile Slider Engine if available
  if (window.TFS && typeof window.TFS.renderProfileSlider === 'function') {
    window.TFS.renderProfileSlider(sessionData);
    return;
  }

  // Fallback if standalone or legacy navbar
  const authContainer = document.getElementById('navbar-auth-slot');
  if (!authContainer) return;

  if (sessionData && sessionData.authenticated && sessionData.user) {
    authContainer.innerHTML = `
      <div class="user-pill">
        <span class="user-avatar-dot"></span>
        <span class="user-name">${sessionData.user}</span>
        <button id="logout-btn" class="btn btn-secondary btn-sm" title="Log out">Logout</button>
      </div>
    `;

    const logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) {
      logoutBtn.addEventListener('click', async () => {
        try {
          await fetch('../common_php/logout.php', { credentials: 'same-origin' });
          window.location.reload();
        } catch (err) {
          window.location.reload();
        }
      });
    }
  } else {
    authContainer.innerHTML = `
      <a href="../login/login.html" class="btn btn-secondary btn-sm">Login</a>
    `;
  }
}

// Display Form Feedback Alert inside container
function showFormAlert(formElem, message, type = 'error') {
  let alertBox = formElem.querySelector('.auth-alert');
  if (!alertBox) {
    alertBox = document.createElement('div');
    alertBox.className = 'auth-alert';
    formElem.prepend(alertBox);
  }
  alertBox.className = `auth-alert ${type}`;
  alertBox.textContent = message;
  alertBox.style.display = 'block';
}

/**
 * Configure 6-Digit Email Verification Code Sender
 */
function setupOtpRequester(btnId, emailInputId, otpGroupId, statusHintId, purpose) {
  const btn = document.getElementById(btnId);
  const emailInput = document.getElementById(emailInputId);
  const otpGroup = document.getElementById(otpGroupId);
  const statusHint = document.getElementById(statusHintId);

  if (!btn || !emailInput) return;

  btn.addEventListener('click', async () => {
    const emailVal = emailInput.value.trim().toLowerCase();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailVal || !emailRegex.test(emailVal)) {
      alert('Please enter a valid email address first.');
      emailInput.focus();
      return;
    }

    btn.disabled = true;
    const originalText = btn.textContent;
    btn.textContent = 'Sending...';
    if (statusHint) {
      statusHint.style.display = 'block';
      statusHint.textContent = 'Sending verification code...';
    }

    try {
      const endpoint = window.location.pathname.includes('/login/') ? 'send_otp.php' : '../login/send_otp.php';
      const formData = new URLSearchParams();
      formData.append('email', emailVal);
      formData.append('purpose', purpose);
      formData.append('csrf_token', activeCsrfToken);

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/x-www-form-urlencoded',
          'Accept': 'application/json'
        },
        body: formData.toString()
      });

      const data = await res.json();

      if (data.success) {
        if (otpGroup) {
          otpGroup.style.display = 'flex';
          const otpInput = otpGroup.querySelector('input');
          if (otpInput) {
            otpInput.focus();
            if (data.dev_otp) {
              otpInput.value = data.dev_otp;
            }
          }
        }

        if (statusHint) {
          statusHint.style.color = 'var(--accent-cyan)';
          statusHint.textContent = data.message + (data.dev_otp ? ` (Local Dev Code: ${data.dev_otp})` : '');
        }

        // Start 60-second cooldown timer
        let cooldown = 60;
        btn.textContent = `Resend (${cooldown}s)`;
        const timer = setInterval(() => {
          cooldown--;
          if (cooldown <= 0) {
            clearInterval(timer);
            btn.disabled = false;
            btn.textContent = 'Resend Code';
          } else {
            btn.textContent = `Resend (${cooldown}s)`;
          }
        }, 1000);
      } else {
        if (statusHint) {
          statusHint.style.color = '#f87171';
          statusHint.textContent = data.message || 'Failed to send code.';
        }
        btn.disabled = false;
        btn.textContent = originalText;
      }
    } catch (err) {
      if (statusHint) {
        statusHint.style.color = '#f87171';
        statusHint.textContent = 'Connection error. Please try again.';
      }
      btn.disabled = false;
      btn.textContent = originalText;
    }
  });
}

document.addEventListener('DOMContentLoaded', () => {
  fetchCsrfAndSession();

  // 1. Setup OTP Senders across pages
  setupOtpRequester('sendRegOtpBtn', 'email', 'regOtpGroup', 'regOtpStatusHint', 'registration');
  setupOtpRequester('sendResetOtpBtn', 'reset_email', 'resetOtpGroup', 'resetOtpStatusHint', 'reset_password');
  setupOtpRequester('sendRecoverOtpBtn', 'recover_email', 'recoverOtpGroup', 'recoverOtpStatusHint', 'recover_username');

  // Alternative Toggles on Forgot Login Page
  const toggleResetAltBtn = document.getElementById('toggleResetAltBtn');
  const resetAltSection = document.getElementById('resetAltSection');
  if (toggleResetAltBtn && resetAltSection) {
    toggleResetAltBtn.addEventListener('click', () => {
      const isHidden = resetAltSection.style.display === 'none';
      resetAltSection.style.display = isHidden ? 'flex' : 'none';
      toggleResetAltBtn.textContent = isHidden ? 'Hide Username & Phone verification ↑' : 'Or verify using Username & Phone ↓';
    });
  }

  const toggleRecoverAltBtn = document.getElementById('toggleRecoverAltBtn');
  const recoverAltSection = document.getElementById('recoverAltSection');
  if (toggleRecoverAltBtn && recoverAltSection) {
    toggleRecoverAltBtn.addEventListener('click', () => {
      const isHidden = recoverAltSection.style.display === 'none';
      recoverAltSection.style.display = isHidden ? 'flex' : 'none';
      toggleRecoverAltBtn.textContent = isHidden ? 'Hide Phone verification ↑' : 'Or find using registered Phone ↓';
    });
  }

  // 2. Attach Login Handler
  const loginForm = document.getElementById('loginForm');
  if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();

      const username = loginForm.querySelector('[name="username"]').value.trim();
      const password = loginForm.querySelector('[name="password"]').value;
      const submitBtn = loginForm.querySelector('[type="submit"]');

      if (!username || !password) {
        showFormAlert(loginForm, 'Please fill in both username and password.');
        return;
      }

      if (submitBtn) submitBtn.disabled = true;

      try {
        const formData = new URLSearchParams();
        formData.append('username', username);
        formData.append('password', password);
        formData.append('csrf_token', activeCsrfToken);

        const res = await fetch('login.php', {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: formData.toString()
        });

        const data = await res.json();

        if (data.success) {
          showFormAlert(loginForm, 'Login successful! Redirecting...', 'success');
          setTimeout(() => {
            window.location.href = '../home/home_page.html';
          }, 800);
        } else {
          showFormAlert(loginForm, data.message || 'Invalid credentials.');
          if (submitBtn) submitBtn.disabled = false;
        }
      } catch (err) {
        showFormAlert(loginForm, 'Connection error. Please try again.');
        if (submitBtn) submitBtn.disabled = false;
      }
    });
  }

  // 3. Attach Registration Handler with Email OTP verification
  const registerForm = document.getElementById('registerForm');
  if (registerForm) {
    registerForm.addEventListener('submit', async (e) => {
      e.preventDefault();

      const firstName = registerForm.querySelector('[name="firstName"]')?.value.trim() || '';
      const lastName = registerForm.querySelector('[name="lastName"]')?.value.trim() || '';
      const email = registerForm.querySelector('[name="email"]')?.value.trim().toLowerCase() || '';
      const otpCode = registerForm.querySelector('[name="otpCode"]')?.value.trim() || '';
      const mobileNumber = registerForm.querySelector('[name="mobileNumber"]')?.value.trim() || '';
      const dateOfBirth = registerForm.querySelector('[name="dateOfBirth"]')?.value.trim() || '';
      const username = registerForm.querySelector('[name="username"]').value.trim();
      const password = registerForm.querySelector('[name="password"]').value;
      const submitBtn = document.getElementById('regSubmitBtn') || registerForm.querySelector('[type="submit"]');

      if (!email) {
        showFormAlert(registerForm, 'Please enter your email address and verify with the 6-digit code.');
        return;
      }

      if (!otpCode || otpCode.length !== 6) {
        showFormAlert(registerForm, 'Please click "Send Code" and enter the 6-digit verification code sent to your email.');
        const otpGroup = document.getElementById('regOtpGroup');
        if (otpGroup) otpGroup.style.display = 'flex';
        const otpInput = registerForm.querySelector('[name="otpCode"]');
        if (otpInput) otpInput.focus();
        return;
      }

      if (password.length < 8) {
        showFormAlert(registerForm, 'Password must be at least 8 characters long.');
        return;
      }

      if (submitBtn) submitBtn.disabled = true;

      try {
        const formData = new URLSearchParams();
        formData.append('firstName', firstName);
        formData.append('lastName', lastName);
        formData.append('email', email);
        formData.append('otpCode', otpCode);
        formData.append('mobileNumber', mobileNumber);
        formData.append('dateOfBirth', dateOfBirth);
        formData.append('username', username);
        formData.append('password', password);
        formData.append('csrf_token', activeCsrfToken);

        const res = await fetch('register.php', {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: formData.toString()
        });

        const data = await res.json();

        if (data.success) {
          showFormAlert(registerForm, data.message + ' Redirecting to sign in...', 'success');
          setTimeout(() => {
            window.location.href = '../login/login.html';
          }, 1800);
        } else {
          showFormAlert(registerForm, data.message || 'Registration failed.');
          if (submitBtn) submitBtn.disabled = false;
        }
      } catch (err) {
        showFormAlert(registerForm, 'Connection error. Please try again.');
        if (submitBtn) submitBtn.disabled = false;
      }
    });
  }

  // 4. Attach Recovery Tab Switching
  const tabButtons = document.querySelectorAll('.recovery-tab-btn');
  tabButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      tabButtons.forEach(b => b.classList.remove('active'));
      document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));

      btn.classList.add('active');
      const targetId = btn.getAttribute('data-tab');
      const targetContent = document.getElementById(targetId);
      if (targetContent) {
        targetContent.classList.add('active');
      }
    });
  });

  // 5. Attach Password Reset Handler (Supports Email OTP & Username/Phone)
  const resetPasswordForm = document.getElementById('resetPasswordForm');
  if (resetPasswordForm) {
    resetPasswordForm.addEventListener('submit', async (e) => {
      e.preventDefault();

      const email = resetPasswordForm.querySelector('[name="email"]')?.value.trim().toLowerCase() || '';
      const otpCode = resetPasswordForm.querySelector('[name="otpCode"]')?.value.trim() || '';
      const username = resetPasswordForm.querySelector('[name="username"]')?.value.trim() || '';
      const mobileNumber = resetPasswordForm.querySelector('[name="mobileNumber"]')?.value.trim() || '';
      const dateOfBirth = resetPasswordForm.querySelector('[name="dateOfBirth"]')?.value.trim() || '';
      const newPassword = resetPasswordForm.querySelector('[name="newPassword"]').value;
      const confirmPassword = resetPasswordForm.querySelector('[name="confirmPassword"]').value;
      const submitBtn = document.getElementById('resetSubmitBtn') || resetPasswordForm.querySelector('[type="submit"]');

      if (!email && !username) {
        showFormAlert(resetPasswordForm, 'Please enter your registered email address or username.');
        return;
      }

      if (email && (!otpCode || otpCode.length !== 6)) {
        showFormAlert(resetPasswordForm, 'Please click "Send Code" and enter the 6-digit code sent to your email.');
        const otpGroup = document.getElementById('resetOtpGroup');
        if (otpGroup) otpGroup.style.display = 'flex';
        return;
      }

      if (newPassword !== confirmPassword) {
        showFormAlert(resetPasswordForm, 'New password and confirmation do not match.');
        return;
      }

      if (newPassword.length < 8) {
        showFormAlert(resetPasswordForm, 'Password must be at least 8 characters long.');
        return;
      }

      if (submitBtn) submitBtn.disabled = true;

      try {
        const formData = new URLSearchParams();
        formData.append('email', email);
        formData.append('otpCode', otpCode);
        formData.append('username', username);
        formData.append('mobileNumber', mobileNumber);
        formData.append('dateOfBirth', dateOfBirth);
        formData.append('newPassword', newPassword);
        formData.append('confirmPassword', confirmPassword);
        formData.append('csrf_token', activeCsrfToken);
        formData.append('is_ajax', '1');

        const res = await fetch('reset_password.php', {
          method: 'POST',
          headers: { 
            'Content-Type': 'application/x-www-form-urlencoded',
            'Accept': 'application/json',
            'X-Requested-With': 'XMLHttpRequest'
          },
          body: formData.toString()
        });

        const data = await res.json();

        if (data.success) {
          showFormAlert(resetPasswordForm, data.message || 'Password updated successfully! You can now use your new password.', 'success');
          
          const newPassInput = resetPasswordForm.querySelector('[name="newPassword"]');
          const confirmPassInput = resetPasswordForm.querySelector('[name="confirmPassword"]');
          if (newPassInput) newPassInput.value = '';
          if (confirmPassInput) confirmPassInput.value = '';

          let promptAction = resetPasswordForm.querySelector('.reset-prompt-actions');
          if (!promptAction) {
            promptAction = document.createElement('div');
            promptAction.className = 'reset-prompt-actions';
            promptAction.style.marginTop = '12px';
            promptAction.innerHTML = `
              <a href="login.html" class="btn btn-primary btn-sm" style="display: block; text-align: center; text-decoration: none;">
                Proceed to Sign In &rarr;
              </a>
            `;
            const alertBox = resetPasswordForm.querySelector('.auth-alert');
            if (alertBox) {
              alertBox.appendChild(promptAction);
            }
          }
        } else {
          showFormAlert(resetPasswordForm, data.message || 'Password reset failed. Please check your verification details.', 'error');
        }
      } catch (err) {
        showFormAlert(resetPasswordForm, 'Connection error. Please try again.', 'error');
      } finally {
        if (submitBtn) submitBtn.disabled = false;
      }
    });
  }

  // 6. Attach Username Recovery Handler (Supports Email OTP & Phone)
  const recoverUsernameForm = document.getElementById('recoverUsernameForm');
  if (recoverUsernameForm) {
    recoverUsernameForm.addEventListener('submit', async (e) => {
      e.preventDefault();

      const email = recoverUsernameForm.querySelector('[name="email"]')?.value.trim().toLowerCase() || '';
      const otpCode = recoverUsernameForm.querySelector('[name="otpCode"]')?.value.trim() || '';
      const mobileNumber = recoverUsernameForm.querySelector('[name="mobileNumber"]')?.value.trim() || '';
      const dateOfBirth = recoverUsernameForm.querySelector('[name="dateOfBirth"]')?.value.trim() || '';
      const submitBtn = document.getElementById('recoverSubmitBtn') || recoverUsernameForm.querySelector('[type="submit"]');
      const resultBox = document.getElementById('recoveredResultBox');
      const displayElem = document.getElementById('recoveredUsernameDisplay');

      if (!email && !mobileNumber) {
        showFormAlert(recoverUsernameForm, 'Please enter your registered email address or phone number.');
        return;
      }

      if (submitBtn) submitBtn.disabled = true;
      if (resultBox) resultBox.style.display = 'none';

      try {
        const formData = new URLSearchParams();
        formData.append('email', email);
        formData.append('otpCode', otpCode);
        formData.append('mobileNumber', mobileNumber);
        formData.append('dateOfBirth', dateOfBirth);
        formData.append('csrf_token', activeCsrfToken);
        formData.append('is_ajax', '1');

        const res = await fetch('recover_username.php', {
          method: 'POST',
          headers: { 
            'Content-Type': 'application/x-www-form-urlencoded',
            'Accept': 'application/json',
            'X-Requested-With': 'XMLHttpRequest'
          },
          body: formData.toString()
        });

        const data = await res.json();

        if (data.success && data.username) {
          showFormAlert(recoverUsernameForm, 'Account verified successfully!', 'success');
          if (resultBox && displayElem) {
            displayElem.textContent = data.username;
            resultBox.style.display = 'block';
          }
        } else {
          showFormAlert(recoverUsernameForm, data.message || 'Account not found.');
        }
      } catch (err) {
        showFormAlert(recoverUsernameForm, 'Connection error. Please try again.');
      } finally {
        if (submitBtn) submitBtn.disabled = false;
      }
    });
  }
});
