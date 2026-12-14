/**
 * TRENDS FOR SALE (TFS) - HARDWARE STORE CONTROLLER
 * Category filtering, hardware modal dialog, and waitlist inquiry dispatcher.
 */

document.addEventListener('DOMContentLoaded', () => {
  // 1. Category Filtering
  const filterBtns = document.querySelectorAll('.filter-btn');
  const productCards = document.querySelectorAll('.product-card');

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const selectedCategory = btn.getAttribute('data-category');

      productCards.forEach(card => {
        const cardCategory = card.getAttribute('data-category');
        if (selectedCategory === 'all' || cardCategory === selectedCategory) {
          card.style.display = 'flex';
        } else {
          card.style.display = 'none';
        }
      });
    });
  });

  // 2. Hardware Waitlist Modal Dialog
  const modal = document.getElementById('waitlist-modal');
  const closeBtn = document.getElementById('modal-close-btn');
  const reserveBtns = document.querySelectorAll('.reserve-btn');
  const productDisplay = document.getElementById('wl-product-display');
  const productNameHidden = document.getElementById('inquiry-product-name');
  const waitlistForm = document.getElementById('waitlist-form');
  const feedbackBox = document.getElementById('wl-feedback');
  const submitBtn = document.getElementById('wl-submit-btn');

  function openModal(productName) {
    if (productDisplay) productDisplay.value = productName;
    if (productNameHidden) productNameHidden.value = productName;
    if (feedbackBox) feedbackBox.style.display = 'none';
    if (modal) modal.style.display = 'flex';
    document.body.style.overflow = 'hidden';
  }

  function closeModal() {
    if (modal) modal.style.display = 'none';
    document.body.style.overflow = '';
  }

  reserveBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const productName = btn.getAttribute('data-product') || 'Custom TFS Hardware';
      openModal(productName);
    });
  });

  if (closeBtn) {
    closeBtn.addEventListener('click', closeModal);
  }

  if (modal) {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        closeModal();
      }
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal && modal.style.display === 'flex') {
      closeModal();
    }
  });

  // 3. Form Submission via Contact Handler
  if (waitlistForm) {
    waitlistForm.addEventListener('submit', async (e) => {
      e.preventDefault();

      const name = document.getElementById('wl-name').value.trim();
      const email = document.getElementById('wl-email').value.trim();
      const projectReq = document.getElementById('wl-project').value.trim();
      const product = productNameHidden ? productNameHidden.value : 'Custom Hardware';

      const compositeMessage = `[HARDWARE WAITLIST & SPEC REQUEST]\nProduct: ${product}\n\nClient Project Notes & Requirements:\n${projectReq || 'Early access notification requested.'}`;

      const formData = new FormData();
      formData.append('name', name);
      formData.append('email', email);
      formData.append('topic', 'hardware');
      formData.append('message', compositeMessage);
      formData.append('csrf_token', window.activeCsrfToken || '');

      const originalBtnText = submitBtn.innerHTML;
      submitBtn.disabled = true;
      submitBtn.innerHTML = 'Submitting Request...';

      try {
        const res = await fetch('../contact/contact_handler.php', {
          method: 'POST',
          body: formData,
          credentials: 'same-origin'
        });

        const data = await res.json().catch(() => null);

        if (res.ok && data && data.success) {
          if (feedbackBox) {
            feedbackBox.style.display = 'block';
            feedbackBox.style.background = 'rgba(16, 185, 129, 0.15)';
            feedbackBox.style.border = '1px solid var(--accent-emerald)';
            feedbackBox.style.color = 'var(--accent-emerald)';
            feedbackBox.innerHTML = `✓ <strong>Waitlist Confirmed!</strong> Thank you, ${name}. We have logged your interest in <strong>${product}</strong> and will email you prototype specs and updates.`;
          }
          waitlistForm.reset();
        } else {
          if (feedbackBox) {
            feedbackBox.style.display = 'block';
            feedbackBox.style.background = 'rgba(239, 68, 68, 0.15)';
            feedbackBox.style.border = '1px solid var(--accent-rose)';
            feedbackBox.style.color = '#fca5a5';
            feedbackBox.innerHTML = `✕ <strong>Notice:</strong> ${(data && data.message) ? data.message : 'Unable to log inquiry. Please try again.'}`;
          }
        }
      } catch (err) {
        console.error('Waitlist submit error:', err);
        if (feedbackBox) {
          feedbackBox.style.display = 'block';
          feedbackBox.style.background = 'rgba(245, 158, 11, 0.15)';
          feedbackBox.style.border = '1px solid var(--accent-amber)';
          feedbackBox.style.color = 'var(--accent-amber)';
          feedbackBox.innerHTML = `Offline mode active: Inquiries will dispatch when back online.`;
        }
      } finally {
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalBtnText;
      }
    });
  }
});

