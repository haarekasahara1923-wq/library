// =======================================
// PARUL LIBRARY - ADMIN PANEL JAVASCRIPT
// =======================================

document.addEventListener('DOMContentLoaded', () => {
  // Elements
  const loginWrapper = document.getElementById('loginWrapper');
  const dashboardWrapper = document.getElementById('dashboardWrapper');
  const adminLoginForm = document.getElementById('adminLoginForm');
  const loginError = document.getElementById('loginError');
  const errorMessage = document.getElementById('errorMessage');
  
  // Dashboard Elements
  const logoutBtn = document.getElementById('logoutBtn');
  const refreshBtn = document.getElementById('refreshBtn');
  const searchFilter = document.getElementById('searchFilter');
  const dataLoader = document.getElementById('dataLoader');
  
  // Stat Elements
  const statTotalBookings = document.getElementById('statTotalBookings');
  const statTotalMessages = document.getElementById('statTotalMessages');
  const statLatestRequest = document.getElementById('statLatestRequest');
  
  // Table Elements
  const bookingsTableSection = document.getElementById('bookingsTableSection');
  const messagesTableSection = document.getElementById('messagesTableSection');
  const bookingsTableBody = document.getElementById('bookingsTableBody');
  const messagesTableBody = document.getElementById('messagesTableBody');
  const bookingsEmptyState = document.getElementById('bookingsEmptyState');
  const messagesEmptyState = document.getElementById('messagesEmptyState');

  // Local State Cache
  let allBookings = [];
  let allMessages = [];
  let currentTab = 'bookings';

  // Check Session on Start
  const token = localStorage.getItem('adminToken');
  if (token) {
    showDashboard();
  } else {
    showLogin();
  }

  // ====== LOGIN FLOW ======
  adminLoginForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    loginError.style.display = 'none';

    const email = document.getElementById('adminEmail').value.trim();
    const password = document.getElementById('adminPassword').value;

    const submitBtn = adminLoginForm.querySelector('button[type="submit"]');
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Authenticating...';

    try {
      const response = await fetch('/api/admin/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ email, password })
      });

      const data = await response.json();

      if (response.ok && data.success) {
        localStorage.setItem('adminToken', data.token);
        showDashboard();
      } else {
        showError(data.error || 'Invalid credentials. Please try again.');
      }
    } catch (err) {
      console.error('Login error:', err);
      showError('Connection error. Failed to reach verification server.');
    } finally {
      submitBtn.disabled = false;
      submitBtn.innerHTML = '<i class="fas fa-sign-in-alt"></i> Login Securely';
    }
  });

  // ====== LOGOUT FLOW ======
  logoutBtn?.addEventListener('click', () => {
    localStorage.removeItem('adminToken');
    showLogin();
  });

  // ====== DATA FETCHING ======
  async function fetchDashboardData() {
    const sessionToken = localStorage.getItem('adminToken');
    if (!sessionToken) return;

    // Show loaders, hide tables
    dataLoader.style.display = 'flex';
    bookingsTableBody.innerHTML = '';
    messagesTableBody.innerHTML = '';
    bookingsEmptyState.style.display = 'none';
    messagesEmptyState.style.display = 'none';

    try {
      const response = await fetch('/api/admin/data', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${sessionToken}`
        }
      });

      if (response.status === 401) {
        // Expired/Invalid Session
        localStorage.removeItem('adminToken');
        alert('Your session has expired. Please log in again.');
        showLogin();
        return;
      }

      const data = await response.json();

      if (response.ok && data.success) {
        allBookings = data.bookings || [];
        allMessages = data.messages || [];
        
        updateStats();
        renderBookings(allBookings);
        renderMessages(allMessages);
      } else {
        alert('Error loading dashboard data: ' + (data.error || 'Unknown error'));
      }
    } catch (err) {
      console.error('Fetch dashboard data error:', err);
      alert('Could not retrieve latest data. Please check your network connection.');
    } finally {
      dataLoader.style.display = 'none';
    }
  }

  // Refresh Trigger
  refreshBtn?.addEventListener('click', fetchDashboardData);

  // ====== STATS & RENDERING ======
  function updateStats() {
    if (statTotalBookings) statTotalBookings.textContent = allBookings.length;
    if (statTotalMessages) statTotalMessages.textContent = allMessages.length;

    // Calculate time since last activity
    let latestTime = null;
    if (allBookings.length > 0) {
      latestTime = new Date(allBookings[0].created_at);
    }
    if (allMessages.length > 0) {
      const msgTime = new Date(allMessages[0].created_at);
      if (!latestTime || msgTime > latestTime) {
        latestTime = msgTime;
      }
    }

    if (latestTime && statLatestRequest) {
      const diffMs = Date.now() - latestTime.getTime();
      const diffMins = Math.floor(diffMs / 60000);
      if (diffMins < 1) {
        statLatestRequest.textContent = 'Just now';
      } else if (diffMins < 60) {
        statLatestRequest.textContent = `${diffMins}m ago`;
      } else {
        const diffHours = Math.floor(diffMins / 60);
        statLatestRequest.textContent = `${diffHours}h ago`;
      }
    } else if (statLatestRequest) {
      statLatestRequest.textContent = 'N/A';
    }
  }

  function renderBookings(bookingsList) {
    bookingsTableBody.innerHTML = '';
    
    if (bookingsList.length === 0) {
      bookingsEmptyState.style.display = 'block';
      return;
    }
    
    bookingsEmptyState.style.display = 'none';

    bookingsList.forEach(booking => {
      const dateStr = new Date(booking.created_at).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' });
      const row = document.createElement('tr');
      row.innerHTML = `
        <td style="font-family: monospace; font-size: 0.85rem;">#${booking.id}</td>
        <td style="font-weight: 600; color: #fff;">${escapeHtml(booking.name)}</td>
        <td>
          <a href="tel:${booking.phone}" class="badge-phone">
            <i class="fas fa-phone-alt"></i> ${escapeHtml(booking.phone)}
          </a>
        </td>
        <td><span class="badge-exam">${escapeHtml(booking.exam)}</span></td>
        <td style="font-size: 0.85rem;">${dateStr}</td>
        <td>
          <a href="https://wa.me/${formatWhatsappPhone(booking.phone)}?text=Hi%20${encodeURIComponent(booking.name)}%20this%20is%20Parul%20Library.%20We%20received%20your%20seat%20booking..." 
             class="btn btn-whatsapp" target="_blank" style="padding: 6px 12px; font-size: 0.8rem;">
            <i class="fab fa-whatsapp"></i> Chat
          </a>
        </td>
      `;
      bookingsTableBody.appendChild(row);
    });
  }

  function renderMessages(messagesList) {
    messagesTableBody.innerHTML = '';

    if (messagesList.length === 0) {
      messagesEmptyState.style.display = 'block';
      return;
    }

    messagesEmptyState.style.display = 'none';

    messagesList.forEach(msg => {
      const dateStr = new Date(msg.created_at).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' });
      const emailContent = msg.email ? `<a href="mailto:${msg.email}" style="color:var(--primary);text-decoration:none;">${escapeHtml(msg.email)}</a>` : '<span style="opacity:0.4">No email</span>';
      
      const row = document.createElement('tr');
      row.innerHTML = `
        <td style="font-family: monospace; font-size: 0.85rem;">#${msg.id}</td>
        <td style="font-weight: 600; color: #fff;">${escapeHtml(msg.name)}</td>
        <td style="font-size: 0.85rem; line-height: 1.4;">
          <div><i class="fas fa-phone-alt" style="color:#4ade80;"></i> ${escapeHtml(msg.phone)}</div>
          <div><i class="fas fa-envelope" style="color:var(--primary);"></i> ${emailContent}</div>
        </td>
        <td style="font-weight: 500;">${escapeHtml(msg.subject || 'General inquiry')}</td>
        <td style="font-size: 0.85rem; max-width: 300px; white-space: pre-wrap; line-height: 1.4;">${escapeHtml(msg.message)}</td>
        <td style="font-size: 0.85rem;">${dateStr}</td>
      `;
      messagesTableBody.appendChild(row);
    });
  }

  // ====== FILTER / SEARCH FLOW ======
  searchFilter?.addEventListener('input', () => {
    const query = searchFilter.value.toLowerCase().trim();

    if (currentTab === 'bookings') {
      const filtered = allBookings.filter(b => 
        b.name.toLowerCase().includes(query) || 
        b.phone.toLowerCase().includes(query) || 
        b.exam.toLowerCase().includes(query)
      );
      renderBookings(filtered);
    } else {
      const filtered = allMessages.filter(m => 
        m.name.toLowerCase().includes(query) || 
        m.phone.toLowerCase().includes(query) || 
        (m.email && m.email.toLowerCase().includes(query)) ||
        (m.subject && m.subject.toLowerCase().includes(query)) ||
        m.message.toLowerCase().includes(query)
      );
      renderMessages(filtered);
    }
  });

  // ====== TAB SWITCHING ======
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const target = e.currentTarget.dataset.tab;
      currentTab = target;

      // Toggle tab buttons
      document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
      e.currentTarget.classList.add('active');

      // Toggle table visibility
      if (target === 'bookings') {
        bookingsTableSection.style.display = 'block';
        messagesTableSection.style.display = 'none';
      } else {
        bookingsTableSection.style.display = 'none';
        messagesTableSection.style.display = 'block';
      }

      // Reset search filter
      if (searchFilter) searchFilter.value = '';
      renderBookings(allBookings);
      renderMessages(allMessages);
    });
  });

  // ====== UI STATE MANAGEMENT ======
  function showDashboard() {
    loginWrapper.style.display = 'none';
    dashboardWrapper.style.display = 'block';
    fetchDashboardData();
  }

  function showLogin() {
    loginWrapper.style.display = 'block';
    dashboardWrapper.style.display = 'none';
    loginError.style.display = 'none';
    if (adminLoginForm) adminLoginForm.reset();
  }

  function showError(msg) {
    errorMessage.textContent = msg;
    loginError.style.display = 'flex';
  }

  // ====== UTILITY FUNCTIONS ======
  function escapeHtml(str) {
    if (!str) return '';
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  function formatWhatsappPhone(phone) {
    // Strip non-numeric characters
    let cleaned = phone.replace(/\D/g, '');
    
    // Default country code to India (+91) if not included
    if (cleaned.length === 10) {
      cleaned = '91' + cleaned;
    }
    return cleaned;
  }
});
