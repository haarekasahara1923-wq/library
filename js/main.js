// =======================================
// PARUL LIBRARY - MAIN JAVASCRIPT
// =======================================

// ====== NAVBAR SCROLL EFFECT ======
const navbar = document.getElementById('navbar');
const backToTop = document.getElementById('backToTop');

window.addEventListener('scroll', () => {
  if (window.scrollY > 50) {
    navbar?.classList.add('scrolled');
    backToTop?.classList.add('visible');
  } else {
    navbar?.classList.remove('scrolled');
    backToTop?.classList.remove('visible');
  }
});

// ====== MOBILE MENU ======
const menuToggle = document.getElementById('menuToggle');
const navMenu = document.getElementById('navMenu');

menuToggle?.addEventListener('click', () => {
  menuToggle.classList.toggle('active');
  navMenu.classList.toggle('open');
});

// Close menu on nav link click
document.querySelectorAll('.nav-link').forEach(link => {
  link.addEventListener('click', () => {
    menuToggle?.classList.remove('active');
    navMenu?.classList.remove('open');
  });
});

// ====== BACK TO TOP ======
backToTop?.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

// ====== SCROLL ANIMATIONS ======
const observerOptions = {
  threshold: 0.1,
  rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('animated');
    }
  });
}, observerOptions);

document.querySelectorAll('.animate-on-scroll, .animate-left, .animate-right').forEach(el => {
  observer.observe(el);
});

// ====== HERO PARTICLES ======
const particlesContainer = document.getElementById('particles');
if (particlesContainer) {
  const colors = ['rgba(108,61,209,0.6)', 'rgba(199,125,255,0.5)', 'rgba(26,26,110,0.6)', 'rgba(255,255,255,0.2)'];
  for (let i = 0; i < 20; i++) {
    const p = document.createElement('div');
    p.className = 'particle';
    const size = Math.random() * 6 + 2;
    p.style.cssText = `
      width: ${size}px;
      height: ${size}px;
      background: ${colors[Math.floor(Math.random() * colors.length)]};
      left: ${Math.random() * 100}%;
      animation-duration: ${Math.random() * 12 + 8}s;
      animation-delay: ${Math.random() * 5}s;
    `;
    particlesContainer.appendChild(p);
  }
}

// ====== COUNTER ANIMATION ======
function animateCounter(el, target, duration = 2000) {
  let start = 0;
  const step = (timestamp) => {
    if (!start) start = timestamp;
    const progress = Math.min((timestamp - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3); // ease out cubic
    el.textContent = Math.floor(eased * target);
    if (progress < 1) requestAnimationFrame(step);
    else el.textContent = target;
  };
  requestAnimationFrame(step);
}

const counterObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const el = entry.target;
      const target = parseInt(el.dataset.target);
      if (!el.classList.contains('counted')) {
        el.classList.add('counted');
        animateCounter(el, target);
      }
    }
  });
}, { threshold: 0.5 });

document.querySelectorAll('.counter').forEach(el => counterObserver.observe(el));

// ====== CHATBOT ======
const chatbotFab = document.getElementById('chatbotFab');
const chatbotWindow = document.getElementById('chatbotWindow');
const chatbotClose = document.getElementById('chatbotClose');
const chatMessages = document.getElementById('chatMessages');
const chatInput = document.getElementById('chatInput');

const chatbotKnowledge = {
  fees: {
    keywords: ['fee', 'fees', 'price', 'cost', 'charge', 'rate', 'monthly', '699', 'kitna', 'amount'],
    response: '💰 Our monthly fee is only ₹699/- which includes ALL facilities:\n✅ Individual desk, WiFi, Power backup, CCTV, Drinking water, Charging points & more!\n\n📞 To book: Call or WhatsApp +91 6300655065'
  },
  timings: {
    keywords: ['time', 'timing', 'timing', 'open', 'close', 'hours', 'when', 'kab', 'schedule', 'khulta'],
    response: '⏰ Parul Library Timings:\n🌅 Opening: 6:00 AM\n🌙 Closing: 11:00 PM\n📅 Open 7 days a week — Monday to Sunday!\n\nEarly morning or late night — we\'re here for you!'
  },
  location: {
    keywords: ['location', 'address', 'where', 'kahan', 'place', 'near', 'gwalior', 'murar', 'pinto'],
    response: '📍 Parul Library Address:\nGayatri Vihar Colony,\nNear Visionary Minds School,\nPinto Park, Murar,\nGwalior, Madhya Pradesh\n\n📞 Call for exact directions: +91 6300655065'
  },
  facilities: {
    keywords: ['facility', 'facilities', 'wifi', 'cctv', 'water', 'power', 'backup', 'desk', 'chair', 'washroom', 'parking'],
    response: '🏛️ Parul Library Facilities:\n📶 High-Speed WiFi\n💡 Power Backup\n🔒 CCTV Security\n💧 Purified Drinking Water\n🔌 Charging Points at Desks\n🤫 Silent Study Zone\n🚿 Clean Washrooms\n🅿️ Parking Available\n📖 Individual Partitioned Desks'
  },
  booking: {
    keywords: ['book', 'booking', 'seat', 'join', 'enroll', 'register', 'admission', 'how'],
    response: '📋 How to Book a Seat:\n1️⃣ Visit our Booking page on this website\n2️⃣ Fill in your details\n3️⃣ OR call directly: +91 6300655065\n4️⃣ OR WhatsApp us for instant confirmation!\n\n👉 Seats are limited — book early!'
  },
  exams: {
    keywords: ['jee', 'neet', 'ssc', 'bank', 'banking', 'upsc', 'board', 'competitive', 'exam'],
    response: '🎯 Parul Library is perfect for:\n📚 JEE / JEE Advanced\n🏥 NEET Preparation\n📋 SSC CGL / CHSL / MTS\n🏦 Banking Exams (IBPS, SBI)\n🏛️ UPSC / MPPSC\n📝 Board Exams (10th, 12th)\n\nOur silent environment is designed for serious exam prep!'
  }
};

function getBotResponse(message) {
  const msg = message.toLowerCase();
  for (const [key, data] of Object.entries(chatbotKnowledge)) {
    if (data.keywords.some(kw => msg.includes(kw))) {
      return data.response;
    }
  }
  return '🤖 I\'m not sure about that! For any specific queries, please:\n📞 Call: +91 6300655065\n💬 WhatsApp: +91 6300655065\n\nOr visit our website pages for more information. I\'m happy to help with fees, timings, facilities, or booking! 😊';
}

function appendMessage(text, type) {
  if (!chatMessages) return;
  const msg = document.createElement('div');
  msg.className = `chatbot-msg ${type}`;
  msg.innerHTML = text.replace(/\n/g, '<br>');
  chatMessages.appendChild(msg);
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

function showTypingIndicator() {
  const typing = document.createElement('div');
  typing.className = 'chatbot-msg bot';
  typing.id = 'typingIndicator';
  typing.innerHTML = '<span style="opacity:0.6">Typing...</span>';
  chatMessages?.appendChild(typing);
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

function removeTypingIndicator() {
  document.getElementById('typingIndicator')?.remove();
}

function sendChatMessage() {
  const input = chatInput;
  if (!input) return;
  const message = input.value.trim();
  if (!message) return;

  appendMessage(message, 'user');
  input.value = '';
  showTypingIndicator();

  setTimeout(() => {
    removeTypingIndicator();
    appendMessage(getBotResponse(message), 'bot');
  }, 900 + Math.random() * 500);
}

function sendQuickReply(text) {
  if (!chatInput) return;
  chatInput.value = text;
  sendChatMessage();
}

chatbotFab?.addEventListener('click', () => {
  chatbotWindow?.classList.toggle('open');
});

chatbotClose?.addEventListener('click', () => {
  chatbotWindow?.classList.remove('open');
});

chatInput?.addEventListener('keypress', (e) => {
  if (e.key === 'Enter') sendChatMessage();
});

// Show chatbot greeting after 5 seconds
setTimeout(() => {
  if (chatbotWindow && !chatbotWindow.classList.contains('open')) {
    chatbotFab?.classList.add('greeting');
    const bubble = document.createElement('div');
    bubble.style.cssText = `
      position: fixed;
      bottom: 156px;
      right: 24px;
      background: var(--dark-card);
      border: 1px solid var(--glass-border);
      border-radius: 12px 12px 0 12px;
      padding: 10px 14px;
      font-size: 0.82rem;
      z-index: 998;
      color: var(--text-secondary);
      box-shadow: var(--shadow-card);
      animation: fadeIn 0.3s ease;
      max-width: 200px;
    `;
    bubble.textContent = '👋 Need help? Ask me!';
    document.body.appendChild(bubble);
    setTimeout(() => bubble.remove(), 4000);
  }
}, 5000);

// ====== GALLERY LIGHTBOX ======
const lightbox = document.getElementById('lightbox');
const lightboxImg = document.getElementById('lightboxImg');

function openLightbox(src, alt) {
  if (!lightbox || !lightboxImg) return;
  lightboxImg.src = src;
  lightboxImg.alt = alt;
  lightbox.classList.add('active');
  document.body.style.overflow = 'hidden';
}

function closeLightbox() {
  if (!lightbox) return;
  lightbox.classList.remove('active');
  document.body.style.overflow = '';
}

lightbox?.addEventListener('click', (e) => {
  if (e.target === lightbox) closeLightbox();
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeLightbox();
});
// ====== BOOKING FORM ======
const bookingForm = document.getElementById('bookingForm');
const formSuccess = document.getElementById('formSuccess');

bookingForm?.addEventListener('submit', (e) => {
  e.preventDefault();

  const name = document.getElementById('bookName')?.value;
  const phone = document.getElementById('bookPhone')?.value;
  const exam = document.getElementById('bookExam')?.value;

  const submitButton = bookingForm.querySelector('button[type="submit"]');
  if (submitButton) submitButton.disabled = true;

  fetch('/api/book', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, phone, exam })
  })
  .then(res => {
    if (!res.ok) throw new Error('Server error');
    return res.json();
  })
  .then(data => {
    bookingForm.style.display = 'none';
    if (formSuccess) {
      formSuccess.classList.add('show');
      formSuccess.innerHTML = `
        <div class="success-icon">🎉</div>
        <h2 style="font-size:1.6rem;font-weight:800;margin-bottom:12px;">Booking Request Sent!</h2>
        <p style="color:var(--text-secondary);margin-bottom:20px;">
          Thank you <strong>${name}</strong>! We've received your seat booking request.<br>
          Our team will contact you on <strong>${phone}</strong> within 24 hours.
        </p>
        <a href="https://wa.me/916300655065?text=Hi!%20I%20just%20submitted%20a%20booking%20form%20on%20your%20website.%20My%20name%20is%20${encodeURIComponent(name)}%20and%20I'm%20preparing%20for%20${encodeURIComponent(exam)}." 
           class="btn btn-whatsapp" target="_blank" style="margin-bottom:12px;">
          <i class="fab fa-whatsapp"></i> Confirm on WhatsApp
        </a>
        <br>
        <a href="index.html" class="btn btn-secondary" style="margin-top:8px;">
          <i class="fas fa-home"></i> Back to Home
        </a>
      `;
    }
  })
  .catch(err => {
    console.error('Error submitting booking:', err);
    alert('Oops! Something went wrong while reserving your seat. Please try again or contact us directly on +91 6300655065.');
    if (submitButton) submitButton.disabled = false;
  });
});

// ====== CONTACT FORM ======
const contactForm = document.getElementById('contactForm');
const contactSuccess = document.getElementById('contactSuccess');

contactForm?.addEventListener('submit', (e) => {
  e.preventDefault();
  const name = document.getElementById('contactName')?.value;
  const phone = document.getElementById('contactPhone')?.value;
  const email = document.getElementById('contactEmail')?.value;
  const subject = document.getElementById('contactSubject')?.value;
  const message = document.getElementById('contactMessage')?.value;

  const submitButton = contactForm.querySelector('button[type="submit"]');
  if (submitButton) submitButton.disabled = true;

  fetch('/api/contact', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, phone, email, subject, message })
  })
  .then(res => {
    if (!res.ok) throw new Error('Server error');
    return res.json();
  })
  .then(data => {
    contactForm.style.display = 'none';
    if (contactSuccess) {
      contactSuccess.classList.add('show');
      contactSuccess.innerHTML = `
        <div class="success-icon">✅</div>
        <h2 style="font-size:1.5rem;font-weight:800;margin-bottom:12px;">Message Sent!</h2>
        <p style="color:var(--text-secondary);margin-bottom:20px;">
          Thank you <strong>${name}</strong>! We've received your message and will get back to you soon.
        </p>
        <a href="https://wa.me/916300655065" class="btn btn-whatsapp" target="_blank">
          <i class="fab fa-whatsapp"></i> Chat on WhatsApp
        </a>
      `;
    }
  })
  .catch(err => {
    console.error('Error submitting message:', err);
    alert('Oops! Something went wrong while sending your message. Please try again or contact us directly on +91 6300655065.');
    if (submitButton) submitButton.disabled = false;
  });
});
// ====== ACTIVE NAV LINK ======
const currentPage = window.location.pathname.split('/').pop() || 'index.html';
document.querySelectorAll('.nav-link').forEach(link => {
  const href = link.getAttribute('href');
  if (href === currentPage || (currentPage === '' && href === 'index.html')) {
    link.classList.add('active');
  } else {
    link.classList.remove('active');
  }
});

// ====== TYPING TEXT HERO ======
const typingTarget = document.querySelector('.hero-title .highlight');
if (typingTarget) {
  const texts = ['Study Environment', 'Success Story', 'Exam Journey', 'Future Career'];
  let textIdx = 0, charIdx = 0, isDeleting = false;
  
  const cursor = document.createElement('span');
  cursor.className = 'typing-cursor';
  typingTarget.parentNode?.insertBefore(cursor, typingTarget.nextSibling);

  function typeEffect() {
    const current = texts[textIdx];
    if (isDeleting) {
      typingTarget.textContent = current.substring(0, charIdx - 1);
      charIdx--;
    } else {
      typingTarget.textContent = current.substring(0, charIdx + 1);
      charIdx++;
    }

    if (!isDeleting && charIdx === current.length) {
      setTimeout(() => { isDeleting = true; }, 2000);
    } else if (isDeleting && charIdx === 0) {
      isDeleting = false;
      textIdx = (textIdx + 1) % texts.length;
    }

    const speed = isDeleting ? 60 : 100;
    setTimeout(typeEffect, speed);
  }
  
  setTimeout(typeEffect, 1500);
}

console.log('🏛️ Parul Library website loaded successfully!');
console.log('📞 Contact: +91 6300655065');
