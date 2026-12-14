/**
 * TRENDS FOR SALE (TFS) - USER PROFILE CLIENT CONTROLLER
 * Loads user details, handles avatar uploads, username availability checks, and profile updates.
 */

document.addEventListener('DOMContentLoaded', async () => {
  const profileContentArea = document.getElementById('profileContentArea');
  const unauthNotice = document.getElementById('unauthNotice');
  const globalAlert = document.getElementById('globalProfileAlert');

  function showAlert(message, type = 'success') {
    if (!globalAlert) return;
    globalAlert.className = `profile-feedback ${type}`;
    globalAlert.textContent = message;
    globalAlert.style.display = 'block';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // 1. Fetch current profile details
  try {
    const res = await fetch('get_profile.php', { credentials: 'same-origin' });
    if (!res.ok) {
      if (res.status === 401) {
        if (unauthNotice) unauthNotice.style.display = 'block';
        return;
      }
      throw new Error('Failed to load profile.');
    }

    const data = await res.json();
    if (!data.success || !data.user) {
      if (unauthNotice) unauthNotice.style.display = 'block';
      return;
    }

    const user = data.user;
    if (profileContentArea) profileContentArea.style.display = 'block';

    // Populate Hero Section
    const fullName = [user.firstName, user.lastName].filter(Boolean).join(' ') || user.username;
    document.getElementById('heroDisplayName').textContent = fullName;
    document.getElementById('heroUsername').textContent = '@' + user.username;
    document.getElementById('heroEmail').textContent = user.email || 'No email registered';

    if (user.createdAt) {
      const year = new Date(user.createdAt).getFullYear();
      document.getElementById('heroCreated').textContent = `• Member since ${year}`;
    }

    const emailBadge = document.getElementById('emailVerifiedBadge');
    if (emailBadge) {
      emailBadge.style.display = user.emailVerified ? 'inline-block' : 'none';
    }

    // Populate Avatar
    const avatarImg = document.getElementById('profileAvatarImg');
    const avatarPlaceholder = document.getElementById('profileAvatarPlaceholder');

    if (user.profilePicture) {
      avatarImg.src = user.profilePicture;
      avatarImg.style.display = 'block';
      avatarPlaceholder.style.display = 'none';
    } else {
      avatarPlaceholder.textContent = (user.username || 'U').charAt(0).toUpperCase();
      avatarPlaceholder.style.display = 'flex';
      avatarImg.style.display = 'none';
    }

    // Populate Basic Info Form
    const fnInput = document.getElementById('firstName');
    const lnInput = document.getElementById('lastName');
    const mobInput = document.getElementById('mobileNumber');
    const dobInput = document.getElementById('dateOfBirth');

    if (fnInput) fnInput.value = user.firstName || '';
    if (lnInput) lnInput.value = user.lastName || '';
    if (mobInput) mobInput.value = user.mobileNumber || '';
    if (dobInput) dobInput.value = user.dateOfBirth || '';

    // Populate Login Credentials Form
    const uInput = document.getElementById('profileUsername');
    const emInput = document.getElementById('profileEmail');

    if (uInput) uInput.value = user.username || '';
    if (emInput) emInput.value = user.email || '';

  } catch (err) {
    if (unauthNotice) unauthNotice.style.display = 'block';
  }

  // 2. Real-time Username Availability Checker
  const checkBtn = document.getElementById('checkUsernameBtn');
  const uInput = document.getElementById('profileUsername');
  const checkHint = document.getElementById('usernameCheckHint');

  async function checkUsernameAvailability() {
    if (!uInput || !checkHint) return;
    const name = uInput.value.trim();

    if (!name) {
      checkHint.textContent = 'Please enter a username.';
      checkHint.className = 'username-status-pill taken';
      checkHint.style.display = 'block';
      return;
    }

    checkHint.textContent = 'Checking availability...';
    checkHint.className = 'username-status-pill';
    checkHint.style.display = 'block';

    try {
      const res = await fetch(`check_username.php?username=${encodeURIComponent(name)}`, { credentials: 'same-origin' });
      const resData = await res.json();

      if (resData.available) {
        checkHint.textContent = '✓ ' + resData.message;
        checkHint.className = 'username-status-pill available';
      } else {
        checkHint.textContent = '✗ ' + resData.message;
        checkHint.className = 'username-status-pill taken';
      }
    } catch (e) {
      checkHint.textContent = 'Could not verify username.';
      checkHint.className = 'username-status-pill taken';
    }
  }

  if (checkBtn) {
    checkBtn.addEventListener('click', checkUsernameAvailability);
  }

  // 3. Avatar Upload Handler
  const avatarFileInput = document.getElementById('avatarFileInput');
  if (avatarFileInput) {
    avatarFileInput.addEventListener('change', async () => {
      const file = avatarFileInput.files[0];
      if (!file) return;

      // Instant local preview
      const avatarImg = document.getElementById('profileAvatarImg');
      const avatarPlaceholder = document.getElementById('profileAvatarPlaceholder');
      const reader = new FileReader();
      reader.onload = (e) => {
        avatarImg.src = e.target.result;
        avatarImg.style.display = 'block';
        avatarPlaceholder.style.display = 'none';
      };
      reader.readAsDataURL(file);

      // Upload to server
      const formData = new FormData();
      formData.append('avatarFile', file);
      formData.append('action', 'avatar');
      formData.append('csrf_token', activeCsrfToken || '');

      showAlert('Uploading profile picture...', 'success');

      try {
        const res = await fetch('update_profile.php', {
          method: 'POST',
          body: formData
        });

        const data = await res.json();
        if (data.success) {
          showAlert(data.message || 'Profile picture updated successfully!', 'success');
          if (data.avatarUrl) {
            avatarImg.src = data.avatarUrl;
            if (window.TFS && typeof window.TFS.renderProfileSlider === 'function') {
              window.TFS_SESSION_DATA = window.TFS_SESSION_DATA || {};
              window.TFS_SESSION_DATA.profile_picture = data.avatarUrl.replace(/^.*[\\\/]/, '');
              window.TFS.renderProfileSlider(window.TFS_SESSION_DATA);
            }
          }
        } else {
          showAlert(data.message || 'Failed to upload image.', 'error');
        }
      } catch (err) {
        showAlert('Error uploading profile picture. Please try again.', 'error');
      }
    });
  }

  // 4. Save Personal Information
  const basicForm = document.getElementById('basicInfoForm');
  if (basicForm) {
    basicForm.addEventListener('submit', async (e) => {
      e.preventDefault();

      const btn = document.getElementById('saveBasicBtn');
      if (btn) btn.disabled = true;

      const formData = new URLSearchParams();
      formData.append('action', 'basic');
      formData.append('firstName', document.getElementById('firstName')?.value.trim() || '');
      formData.append('lastName', document.getElementById('lastName')?.value.trim() || '');
      formData.append('mobileNumber', document.getElementById('mobileNumber')?.value.trim() || '');
      formData.append('dateOfBirth', document.getElementById('dateOfBirth')?.value.trim() || '');
      formData.append('csrf_token', activeCsrfToken || '');

      try {
        const res = await fetch('update_profile.php', {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: formData.toString()
        });

        const data = await res.json();
        if (data.success) {
          showAlert(data.message || 'Personal details updated successfully!', 'success');
          // Update hero display name
          const fn = document.getElementById('firstName')?.value.trim() || '';
          const ln = document.getElementById('lastName')?.value.trim() || '';
          if (fn || ln) {
            document.getElementById('heroDisplayName').textContent = [fn, ln].filter(Boolean).join(' ');
          }
        } else {
          showAlert(data.message || 'Failed to update personal details.', 'error');
        }
      } catch (err) {
        showAlert('Connection error. Please try again.', 'error');
      } finally {
        if (btn) btn.disabled = false;
      }
    });
  }

  // 5. Save Login & Security Credentials
  const loginForm = document.getElementById('loginCredsForm');
  if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();

      const currentPassword = document.getElementById('currentPassword')?.value;
      const username = document.getElementById('profileUsername')?.value.trim();
      const email = document.getElementById('profileEmail')?.value.trim();
      const newPassword = document.getElementById('profileNewPassword')?.value;
      const confirmPassword = document.getElementById('profileConfirmPassword')?.value;
      const btn = document.getElementById('saveLoginBtn');

      if (!currentPassword) {
        showAlert('Please enter your current password to authorize security updates.', 'error');
        document.getElementById('currentPassword')?.focus();
        return;
      }

      if (newPassword && newPassword !== confirmPassword) {
        showAlert('New password and confirmation do not match.', 'error');
        return;
      }

      if (btn) btn.disabled = true;

      const formData = new URLSearchParams();
      formData.append('action', 'login');
      formData.append('currentPassword', currentPassword);
      formData.append('username', username);
      formData.append('email', email);
      formData.append('newPassword', newPassword);
      formData.append('confirmPassword', confirmPassword);
      formData.append('csrf_token', activeCsrfToken || '');

      try {
        const res = await fetch('update_profile.php', {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: formData.toString()
        });

        const data = await res.json();
        if (data.success) {
          showAlert(data.message || 'Login credentials updated successfully!', 'success');
          document.getElementById('currentPassword').value = '';
          const np = document.getElementById('profileNewPassword');
          const cp = document.getElementById('profileConfirmPassword');
          if (np) np.value = '';
          if (cp) cp.value = '';

          if (data.username) {
            document.getElementById('heroUsername').textContent = '@' + data.username;
          }
          if (email) {
            document.getElementById('heroEmail').textContent = email;
          }
          if (window.TFS && typeof window.TFS.renderProfileSlider === 'function') {
            window.TFS_SESSION_DATA = window.TFS_SESSION_DATA || {};
            if (data.username) window.TFS_SESSION_DATA.user = data.username;
            if (email) window.TFS_SESSION_DATA.email = email;
            window.TFS.renderProfileSlider(window.TFS_SESSION_DATA);
          }
        } else {
          showAlert(data.message || 'Failed to update credentials.', 'error');
        }
      } catch (err) {
        showAlert('Connection error. Please try again.', 'error');
      } finally {
        if (btn) btn.disabled = false;
      }
    });
  }
});
