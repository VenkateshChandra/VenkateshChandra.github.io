/**
 * TRENDS FOR SALE (TFS) - CONTACT FORM CLIENT CONTROLLER
 * Handles asynchronous submission, dynamic CSRF attachment, honeypot protection,
 * button states, and modern alert notifications.
 */

document.addEventListener('DOMContentLoaded', () => {
  const contactForm = document.getElementById('contact-form');
  if (!contactForm) return;

  const submitBtn = contactForm.querySelector('button[type="submit"]');
  const originalBtnText = submitBtn ? submitBtn.innerHTML : 'Send Message &rarr;';
  const successBox = document.getElementById('contact-success-msg');
  const errorBox = document.getElementById('contact-error-msg');

  contactForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    // Reset previous feedback alerts
    if (successBox) successBox.style.display = 'none';
    if (errorBox) errorBox.style.display = 'none';

    // Retrieve input values
    const nameInput = document.getElementById('contact-name');
    const emailInput = document.getElementById('contact-email');
    const topicInput = document.getElementById('contact-topic');
    const msgInput = document.getElementById('contact-message');
    const honeypotInput = document.getElementById('contact-honeypot');
    const csrfInput = document.getElementById('contact-csrf');

    const name = nameInput ? nameInput.value.trim() : '';
    const email = emailInput ? emailInput.value.trim() : '';
    const topic = topicInput ? topicInput.value : 'hardware';
    const message = msgInput ? msgInput.value.trim() : '';
    const honeypot = honeypotInput ? honeypotInput.value : '';
    const csrf = (csrfInput && csrfInput.value) ? csrfInput.value : (window.activeCsrfToken || '');

    // Basic client validation
    if (!name) {
      showError('Please enter your name.');
      if (nameInput) nameInput.focus();
      return;
    }
    if (!email || !email.includes('@')) {
      showError('Please enter a valid email address.');
      if (emailInput) emailInput.focus();
      return;
    }
    if (!message || message.length < 10) {
      showError('Please provide more details in your message (minimum 10 characters).');
      if (msgInput) msgInput.focus();
      return;
    }

    // Prepare FormData payload
    const formData = new FormData();
    formData.append('name', name);
    formData.append('email', email);
    formData.append('topic', topic);
    formData.append('message', message);
    formData.append('honeypot', honeypot);
    formData.append('csrf_token', csrf);

    // Disable button & show spinner state
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.innerHTML = `
        <span style="display:inline-flex; align-items:center; gap:8px;">
          <svg style="animation: spin 1s linear infinite; width:16px; height:16px;" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"/>
          </svg>
          Transmitting to Engineering...
        </span>
      `;
    }

    try {
      const response = await fetch('contact_handler.php', {
        method: 'POST',
        body: formData,
        credentials: 'same-origin'
      });

      const result = await response.json().catch(() => null);

      if (response.ok && result && result.success) {
        // Show success alert
        if (successBox) {
          successBox.innerHTML = `✓ <strong>Message Received!</strong> ${result.message || 'Thank you for reaching out.'}`;
          successBox.style.display = 'block';
          successBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
        // Reset form
        contactForm.reset();
      } else {
        // Show error from server (e.g. rate limit, validation)
        const errMsg = (result && result.message) ? result.message : 'Unable to submit your message. Please try again.';
        showError(errMsg);
      }
    } catch (err) {
      console.error('Contact submit error:', err);
      showError('Network connectivity issue. Please verify your connection or try again shortly.');
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalBtnText;
      }
    }
  });

  function showError(msg) {
    if (errorBox) {
      errorBox.innerHTML = `✕ <strong>Error:</strong> ${msg}`;
      errorBox.style.display = 'block';
      errorBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    } else {
      alert(msg);
    }
  }
});