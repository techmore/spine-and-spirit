/* ========================================
   Spine & Spirit — Main Scripts
   ======================================== */

/* ---- Where commission requests go ------------------------------------
   Set FORMSPREE_ENDPOINT to your form endpoint (e.g.
   'https://formspree.io/f/abcdwxyz') and the form will post straight to
   it. While it is empty, the form opens a pre-filled email to
   CONTACT_EMAIL instead. Change CONTACT_EMAIL to move that address. */
const CONTACT_EMAIL = 'sdolbec1@gmail.com';
const FORMSPREE_ENDPOINT = '';

document.addEventListener('DOMContentLoaded', function() {

  // ----- Header scroll shadow -----
  const header = document.querySelector('.site-header');
  if (header) {
    window.addEventListener('scroll', function() {
      header.classList.toggle('scrolled', window.scrollY > 20);
    });
  }

  // ----- Mobile menu toggle -----
  const menuToggle = document.querySelector('.menu-toggle');
  const navLinks = document.querySelector('.nav-links');
  if (menuToggle && navLinks) {
    function closeMenu() {
      navLinks.classList.remove('open');
      menuToggle.setAttribute('aria-expanded', 'false');
    }

    menuToggle.addEventListener('click', function() {
      navLinks.classList.toggle('open');
      const isOpen = navLinks.classList.contains('open');
      menuToggle.setAttribute('aria-expanded', isOpen);
    });

    // Close on link click
    navLinks.querySelectorAll('a').forEach(function(link) {
      link.addEventListener('click', closeMenu);
    });

    // Close on Escape
    document.addEventListener('keydown', function(e) {
      if (e.key === 'Escape' && navLinks.classList.contains('open')) {
        closeMenu();
        menuToggle.focus();
      }
    });
  }

  // ----- Active nav link -----
  const currentFile = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a').forEach(function(link) {
    const href = link.getAttribute('href');
    const hrefFile = href.split('/').pop() || 'index.html';
    if (currentFile === hrefFile) {
      link.classList.add('active');
      link.setAttribute('aria-current', 'page');
    }
  });

  // ----- Commission form -----
  initCommissionForm();
});

function initCommissionForm() {
  const form = document.getElementById('commission-form');
  if (!form) return;

  const status = document.getElementById('form-status');
  const bibleSelect = document.getElementById('bible');
  const submitBtn = form.querySelector('button[type="submit"]');

  // Build the edition list from the catalog so it never drifts
  if (bibleSelect) {
    const group = bibleSelect.querySelector('optgroup[data-editions]');
    if (group && typeof PRODUCTS !== 'undefined') {
      PRODUCTS.forEach(function(p) {
        const option = document.createElement('option');
        option.value = p.id;
        option.textContent = p.title + ' — ' + p.version + ' (' + formatPrice(p.price) + ')';
        group.appendChild(option);
      });
    }

    // Pre-select the Bible the visitor came from, e.g. contact.html?bible=niv-gift-rebind
    const requested = new URLSearchParams(window.location.search).get('bible');
    if (requested) {
      bibleSelect.value = requested;
      if (bibleSelect.value !== requested) {
        bibleSelect.value = '';
      }
    }
  }

  form.addEventListener('submit', function(e) {
    const data = new FormData(form);
    const selected = bibleSelect && bibleSelect.options[bibleSelect.selectedIndex];
    const bibleLabel = selected && selected.value ? selected.textContent.trim() : 'Not specified';

    if (FORMSPREE_ENDPOINT) {
      e.preventDefault();
      submitBtn.disabled = true;
      if (status) {
        status.dataset.state = '';
        status.textContent = 'Sending your request…';
      }

      fetch(FORMSPREE_ENDPOINT, {
        method: 'POST',
        headers: { 'Accept': 'application/json' },
        body: data
      }).then(function(response) {
        if (!response.ok) throw new Error('Request failed');
        form.reset();
        if (status) status.textContent = 'Thank you — your request is in. We reply within two business days.';
      }).catch(function() {
        if (status) {
          status.dataset.state = 'error';
          status.textContent = 'That did not go through. Please email ' + CONTACT_EMAIL + ' directly.';
        }
      }).finally(function() {
        submitBtn.disabled = false;
      });
      return;
    }

    // No endpoint configured yet: hand the details to the visitor's email app.
    e.preventDefault();
    const subject = 'Commission request — ' + bibleLabel;
    const body = [
      'Name: ' + (data.get('name') || ''),
      'Email: ' + (data.get('email') || ''),
      'Bible: ' + bibleLabel,
      'Cover and leather: ' + (data.get('leather') || 'Not sure yet'),
      'Timeline: ' + (data.get('timeline') || 'No fixed date'),
      '',
      'Notes:',
      (data.get('notes') || '')
    ].join('\r\n');

    if (status) {
      status.dataset.state = '';
      status.textContent = 'Opening your email app with these details. If nothing happens, email ' + CONTACT_EMAIL + ' directly.';
    }

    window.location.href = 'mailto:' + CONTACT_EMAIL +
      '?subject=' + encodeURIComponent(subject) +
      '&body=' + encodeURIComponent(body);
  });
}
