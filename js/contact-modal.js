/**
 * Jeremy Pringle Portfolio - Contact Modal Component
 * Injects and manages the premium booking/contact experience.
 */

const contactModalHTML = `
<div id="bookingModal" class="modal-overlay" role="dialog" aria-modal="true" aria-label="Contact Jeremy">
  <div class="modal-content">
    <button id="closeModal" class="modal-close" type="button" aria-label="Close">
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
    </button>
    
    <!-- Step 1: Selection -->
    <div id="bookingStep1" class="booking-step active">
      <div class="modal-header">
        <div class="modal-tag">Collaborate</div>
        <h3 class="modal-title">Got an idea?<br>Let's build it.</h3>
        <p class="modal-desc">I take on a limited number of projects each month. Select how you'd like to connect to get started.</p>
      </div>
      <div class="booking-options">
        <button class="modal-btn-option" data-type="virtual">
          <div class="opt-icon">💻</div>
          <div class="opt-text">
            <strong>Virtual Call</strong>
            <span>15-min Google Meet</span>
          </div>
        </button>
        <button class="modal-btn-option" data-type="in-person">
          <div class="opt-icon">☕</div>
          <div class="opt-text">
            <strong>In Person</strong>
            <span>Coffee in Rochester, MN</span>
          </div>
        </button>
        <button class="modal-btn-option" data-type="message">
          <div class="opt-icon">✉️</div>
          <div class="opt-text">
            <strong>Send a Message</strong>
            <span>Direct inquiry</span>
          </div>
        </button>
      </div>
    </div>

    <!-- Step 2: Date/Time Selection -->
    <div id="bookingStep2" class="booking-step">
      <button class="modal-back"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5M12 19l-7-7 7-7"/></svg> Back</button>
      <div class="modal-header">
        <h3 class="modal-title">Request a time</h3>
        <p class="modal-desc">Pick a time that works for a <span id="displayLocationType"></span>. I'll confirm it by email.</p>
      </div>
      <div class="calendar-wrap">
        <div class="days-grid">
          <span>S</span><span>M</span><span>T</span><span>W</span><span>T</span><span>F</span><span>S</span>
        </div>
        <div class="dates-grid" id="datesGrid"></div>
      </div>
      <div class="time-slots-label" id="timeSlotsLabel">Times shown in Central Time (CT)</div>
      <div class="time-slots" id="timeSlots"></div>
    </div>

    <!-- Step 3: Details (Booking) -->
    <div id="bookingStep3" class="booking-step">
      <button class="modal-back"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5M12 19l-7-7 7-7"/></svg> Back</button>
      <div class="modal-header">
        <h3 class="modal-title">Almost there</h3>
        <p class="modal-desc">Requesting <span id="bookingDateTime" style="font-weight: 600; color: var(--text);"></span>. I'll email you to confirm.</p>
      </div>
      <form id="bookingForm" class="booking-form">
        <input type="hidden" id="bookType" name="location">
        <input type="hidden" id="bookDate" name="date">
        <input type="hidden" id="bookTime" name="time">
        <div class="form-group" style="display:none !important;" aria-hidden="true">
          <label>Leave this empty</label>
          <input type="text" name="website_url" tabindex="-1" autocomplete="off">
        </div>
        <div class="form-group">
          <label>Full Name</label>
          <input type="text" name="name" required maxlength="100" autocomplete="name" placeholder="John Doe">
        </div>
        <div class="form-row">
          <div class="form-group">
            <label>Email Address</label>
            <input type="email" name="email" required maxlength="200" autocomplete="email" placeholder="john@example.com">
          </div>
          <div class="form-group">
            <label>Phone (Optional)</label>
            <input type="tel" name="phone" maxlength="40" autocomplete="tel" placeholder="(507) 000-0000">
          </div>
        </div>
        <div class="form-group">
          <label>Briefly, what are we building?</label>
          <textarea name="message" maxlength="4000" placeholder="A new SaaS platform, a portfolio redesign, etc." rows="3"></textarea>
        </div>
        <button type="submit" class="btn-p" style="width: 100%; border: none; justify-content: center; margin-top: 10px;" id="confirmBookingBtn">Send request</button>
        <p class="form-error" role="alert" hidden></p>
      </form>
    </div>

    <!-- Step 4: Simple Message Form -->
    <div id="messageStep" class="booking-step">
      <button class="modal-back"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5M12 19l-7-7 7-7"/></svg> Back</button>
      <div class="modal-header">
        <h3 class="modal-title">Send a message</h3>
        <p class="modal-desc">Have a question or a quick inquiry? Drop it below and I'll get back to you within 24 hours.</p>
      </div>
      <form id="messageForm" class="booking-form">
        <div class="form-group" style="display:none !important;" aria-hidden="true">
          <label>Leave this empty</label>
          <input type="text" name="website_url" tabindex="-1" autocomplete="off">
        </div>
        <div class="form-group">
          <label>Full Name</label>
          <input type="text" name="name" required maxlength="100" autocomplete="name" placeholder="John Doe">
        </div>
        <div class="form-row">
          <div class="form-group">
            <label>Email Address</label>
            <input type="email" name="email" required maxlength="200" autocomplete="email" placeholder="john@example.com">
          </div>
          <div class="form-group">
            <label>Phone (Optional)</label>
            <input type="tel" name="phone" maxlength="40" autocomplete="tel" placeholder="(507) 000-0000">
          </div>
        </div>
        <div class="form-group">
          <label>Your Message</label>
          <textarea name="message" required maxlength="4000" placeholder="Tell me a bit about what you're thinking..." rows="5"></textarea>
        </div>
        <button type="submit" class="btn-p" style="width: 100%; border: none; justify-content: center; margin-top: 10px;" id="confirmMessageBtn">Send message</button>
        <p class="form-error" role="alert" hidden></p>
      </form>
    </div>

    <!-- Success State -->
    <div id="bookingSuccess" class="booking-step">
       <div class="success-wrap">
          <div class="success-icon">🎉</div>
          <h2 class="modal-title" id="successTitle">Request sent!</h2>
          <p class="modal-desc" id="successDesc"></p>
          <button class="btn-g" id="finishBookingBtn" style="margin-top: 32px; width: 100%; justify-content: center;">Done</button>
       </div>
    </div>
  </div>
</div>
`;

const injectModal = () => {
  if (document.getElementById('bookingModal')) return;
  const container = document.createElement('div');
  container.innerHTML = contactModalHTML;
  document.body.appendChild(container.firstElementChild);

  // Anti-spam: mark the time of injection
  window._formInjectTime = Date.now();

  initModalLogic();
};

const initModalLogic = () => {
  const modal = document.getElementById('bookingModal');
  const close = document.getElementById('closeModal');
  const steps = document.querySelectorAll('.booking-step');
  const form = document.getElementById('bookingForm');
  let lastTrigger = null;

  const showStep = (stepId) => {
    steps.forEach(s => s.classList.remove('active'));
    const step = document.getElementById(stepId);
    step.classList.add('active');
    step.querySelectorAll('.form-error').forEach(e => { e.hidden = true; e.textContent = ''; });
    const focusTarget = step.querySelector('input:not([type=hidden]):not([tabindex="-1"]), button:not(.modal-back)');
    if (focusTarget) setTimeout(() => focusTarget.focus({ preventScroll: true }), 60);
  };

  const openModal = (stepId, trigger) => {
    lastTrigger = trigger || document.activeElement;
    modal.classList.add('active');
    document.body.classList.add('modal-open');
    showStep(stepId);
  };

  const closeModal = () => {
    modal.classList.remove('active');
    document.body.classList.remove('modal-open');
    document.body.style.overflow = '';
    if (lastTrigger && typeof lastTrigger.focus === 'function') lastTrigger.focus({ preventScroll: true });
  };

  // Open triggers
  document.querySelectorAll('.openBookingBtn, .nav-cta, .openMessageBtn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      openModal(btn.classList.contains('openMessageBtn') ? 'messageStep' : 'bookingStep1', btn);
    });
  });

  close.onclick = closeModal;
  modal.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('active')) closeModal();
  });

  // Step 1 -> 2 or 4
  document.querySelectorAll('.modal-btn-option').forEach(btn => {
    btn.type = 'button';
    btn.onclick = () => {
      const type = btn.getAttribute('data-type');
      if (type === 'message') {
        showStep('messageStep');
      } else {
        document.getElementById('bookType').value = type;
        document.getElementById('displayLocationType').textContent = type === 'virtual' ? '15-minute video call' : 'coffee in Rochester';
        showStep('bookingStep2');
        generateDates();
      }
    };
  });

  // Back buttons
  document.querySelectorAll('.modal-back').forEach(btn => {
    btn.type = 'button';
    btn.onclick = () => {
      const current = btn.closest('.booking-step').id;
      if (current === 'bookingStep2' || current === 'messageStep') showStep('bookingStep1');
      if (current === 'bookingStep3') showStep('bookingStep2');
    };
  });

  // Calendar: the next three weeks of weekdays, starting tomorrow.
  // These are requests, not live availability. Jeremy confirms by email.
  let selectedDate = null;
  const generateDates = () => {
    const grid = document.getElementById('datesGrid');
    grid.innerHTML = '';
    document.getElementById('timeSlots').innerHTML = '';
    selectedDate = null;

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const start = new Date(today);
    start.setDate(today.getDate() - today.getDay()); // Sunday of this week
    const end = new Date(start);
    end.setDate(start.getDate() + 20);

    const fmt = (d) => d.toLocaleDateString('en-US', { month: 'long' });
    const header = document.createElement('div');
    header.style.cssText = 'grid-column: 1 / -1; font-size: 0.75rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.1em; color: var(--text3); margin-bottom: 12px; text-align: left;';
    header.textContent = fmt(start) === fmt(end) ? `${fmt(start)} ${start.getFullYear()}` : `${fmt(start)} – ${fmt(end)} ${end.getFullYear()}`;
    grid.appendChild(header);

    for (let i = 0; i < 21; i++) {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      const day = d.getDay();
      const unavailable = d <= today || day === 0 || day === 6;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'date-btn';
      btn.setAttribute('aria-label', d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' }));
      if (unavailable) {
        btn.disabled = true;
        btn.style.opacity = '0.2';
        btn.style.cursor = 'default';
      }
      const strong = document.createElement('strong');
      strong.textContent = d.getDate();
      btn.appendChild(strong);
      btn.onclick = () => {
        document.querySelectorAll('.date-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        selectedDate = d;
        renderTimes();
      };
      grid.appendChild(btn);
    }
  };

  const renderTimes = () => {
    const slots = document.getElementById('timeSlots');
    slots.innerHTML = '';
    slots.classList.add('active');
    document.getElementById('timeSlotsLabel')?.classList.add('active');
    ['9:00 AM', '11:30 AM', '1:00 PM', '3:30 PM'].forEach(t => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'time-slot';
      b.textContent = t;
      b.onclick = () => {
        document.querySelectorAll('.time-slot').forEach(s => s.classList.remove('selected'));
        b.classList.add('selected');
        const fullDate = selectedDate.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
        document.getElementById('bookingDateTime').textContent = `${fullDate} at ${t} (Central)`;
        document.getElementById('bookDate').value = fullDate;
        document.getElementById('bookTime').value = t;
        showStep('bookingStep3');
      };
      slots.appendChild(b);
    });
  };

  const showError = (formElement, text) => {
    const el = formElement.querySelector('.form-error');
    if (!el) return;
    el.textContent = text;
    el.hidden = false;
  };

  // Shared submit helper. Shows success only when the server says it worked.
  const handleSubmission = async (formElement, endpoint, successTitle, successLead) => {
    const btn = formElement.querySelector('button[type="submit"]');
    const originalText = btn.textContent;
    const errorEl = formElement.querySelector('.form-error');
    if (errorEl) { errorEl.hidden = true; errorEl.textContent = ''; }

    const data = Object.fromEntries(new FormData(formElement).entries());
    data._submissionSpeed = Date.now() - (window._formInjectTime || 0);
    data._jsChallenge = 42 * 2; // Simple proof of JS execution

    const subHash = `${data.name}|${data.email}|${(data.message || '').slice(0, 40)}`;
    window._recentSubmissions = window._recentSubmissions || [];
    if (window._recentSubmissions.includes(subHash)) {
      showError(formElement, "That one's already sent. I'll be in touch soon.");
      return;
    }

    btn.disabled = true;
    btn.textContent = 'Sending...';
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      let body = {};
      try { body = await res.json(); } catch (_) { /* ignore */ }
      if (!res.ok) throw new Error(body.error || 'Something went wrong.');

      window._recentSubmissions.push(subHash);
      if (typeof confetti === 'function' && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 }, zIndex: 20000 });
      }

      document.getElementById('successTitle').textContent = successTitle;
      const desc = document.getElementById('successDesc');
      desc.textContent = successLead + ' ';
      const strong = document.createElement('strong');
      strong.textContent = data.email;
      desc.appendChild(strong);
      desc.appendChild(document.createTextNode('.'));
      formElement.reset();
      showStep('bookingSuccess');
    } catch (err) {
      showError(formElement, `${err.message} You can also email me at hey@jeremypringle.com.`);
    } finally {
      btn.disabled = false;
      btn.textContent = originalText;
    }
  };

  if (form) {
    form.onsubmit = (e) => {
      e.preventDefault();
      handleSubmission(form, '/.netlify/functions/book-call', 'Request sent!',
        "Thanks! The time isn't booked yet. I'll check my calendar and email you to confirm at");
    };
  }

  const messageForm = document.getElementById('messageForm');
  if (messageForm) {
    messageForm.onsubmit = (e) => {
      e.preventDefault();
      handleSubmission(messageForm, '/.netlify/functions/send-message', 'Message sent!',
        "Thanks for reaching out! I'll reply within 24 hours at");
    };
  }

  document.getElementById('finishBookingBtn').onclick = closeModal;

  window.openContactModal = () => openModal('bookingStep1');
};

document.addEventListener('DOMContentLoaded', injectModal);
