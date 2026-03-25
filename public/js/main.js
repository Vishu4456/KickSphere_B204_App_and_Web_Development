
// KickSphere - Shared JavaScript Utilities


const API_BASE = '';

// ---------- Auth Management (localStorage) ----------
const Auth = {
  TOKEN_KEY: 'kicksphere_token',
  USER_KEY: 'kicksphere_user',

  getToken() {
    return localStorage.getItem(this.TOKEN_KEY);
  },

  getUser() {
    const data = localStorage.getItem(this.USER_KEY);
    return data ? JSON.parse(data) : null;
  },

  isLoggedIn() {
    return !!this.getToken();
  },

  login(token, user) {
    localStorage.setItem(this.TOKEN_KEY, token);
    localStorage.setItem(this.USER_KEY, JSON.stringify(user));
  },

  logout() {
    localStorage.removeItem(this.TOKEN_KEY);
    localStorage.removeItem(this.USER_KEY);
    window.location.href = 'login.html';
  },

  getAuthHeaders() {
    const token = this.getToken();
    return token ? { 'Authorization': `Bearer ${token}` } : {};
  }
};

// ---------- Cart Management (localStorage) ----------
const Cart = {
  KEY: 'kicksphere_cart',

  getItems() {
    return JSON.parse(localStorage.getItem(this.KEY) || '[]');
  },

  saveItems(items) {
    localStorage.setItem(this.KEY, JSON.stringify(items));
    this.updateCartCount();
  },

  addItem(product, size, quantity = 1) {
    const items = this.getItems();
    const existingIndex = items.findIndex(
      item => item.productId === product._id && item.size === size
    );

    if (existingIndex > -1) {
      items[existingIndex].quantity += quantity;
    } else {
      items.push({
        productId: product._id,
        name: product.name,
        price: product.price,
        image: product.image,
        brand: product.brand,
        size: size,
        quantity: quantity
      });
    }

    this.saveItems(items);
    showToast(`${product.name} added to cart!`, 'success');
  },

  removeItem(productId, size) {
    let items = this.getItems();
    items = items.filter(item => !(item.productId === productId && item.size === size));
    this.saveItems(items);
  },

  updateQuantity(productId, size, quantity) {
    const items = this.getItems();
    const index = items.findIndex(
      item => item.productId === productId && item.size === size
    );
    if (index > -1) {
      items[index].quantity = Math.max(1, quantity);
      this.saveItems(items);
    }
  },

  getTotal() {
    return this.getItems().reduce((sum, item) => sum + (item.price * item.quantity), 0);
  },

  getCount() {
    return this.getItems().reduce((count, item) => count + item.quantity, 0);
  },

  clear() {
    localStorage.removeItem(this.KEY);
    this.updateCartCount();
  },

  updateCartCount() {
    const countElements = document.querySelectorAll('.cart-count');
    const count = this.getCount();
    countElements.forEach(el => {
      el.textContent = count;
      el.style.display = count > 0 ? 'flex' : 'none';
    });
  }
};

// ---------- Toast Notifications ----------
function showToast(message, type = 'info') {
  let container = document.querySelector('.toast-container');
  if (!container) {
    container = document.createElement('div');
    container.className = 'toast-container';
    document.body.appendChild(container);
  }

  const icons = {
    success: '+',
    error: 'x',
    info: 'i'
  };

  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `
    <span class="toast-icon">${icons[type] || icons.info}</span>
    <span class="toast-message">${message}</span>
    <span class="toast-close" onclick="this.parentElement.remove()">x</span>
  `;

  container.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(100%)';
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}

// ---------- Navbar ----------
function initNavbar() {
  // Scroll effect
  window.addEventListener('scroll', () => {
    const navbar = document.querySelector('.navbar');
    if (navbar) {
      navbar.classList.toggle('scrolled', window.scrollY > 50);
    }
  });

  // Hamburger menu
  const hamburger = document.querySelector('.nav-hamburger');
  const navLinks = document.querySelector('.nav-links');
  if (hamburger && navLinks) {
    hamburger.addEventListener('click', () => {
      navLinks.classList.toggle('open');
    });

    navLinks.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        navLinks.classList.remove('open');
      });
    });
  }

  // Set active nav link
  const currentPage = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a').forEach(link => {
    const href = link.getAttribute('href');
    if (href === currentPage || (currentPage === '' && href === 'index.html')) {
      link.classList.add('active');
    }
  });

  // Update auth state in navbar
  updateNavbarAuth();

  // Initialize cart count
  Cart.updateCartCount();
}

function updateNavbarAuth() {
  const authArea = document.getElementById('authArea');
  if (!authArea) return;

  if (Auth.isLoggedIn()) {
    const user = Auth.getUser();
    authArea.innerHTML = `
      <span class="nav-user-name">${user ? user.name : 'User'}</span>
      <a href="#" class="nav-link-btn" onclick="Auth.logout(); return false;">Logout</a>
    `;
  } else {
    authArea.innerHTML = `
      <a href="login.html" class="nav-link-btn">Login</a>
      <a href="register.html" class="btn btn-primary btn-sm">Register</a>
    `;
  }
}

// ---------- Format Currency ----------
function formatPrice(price) {
  return `$${parseFloat(price).toFixed(2)}`;
}

// ---------- API Fetch Helper ----------
async function apiFetch(endpoint, options = {}) {
  try {
    const res = await fetch(`${API_BASE}${endpoint}`, {
      headers: { 'Content-Type': 'application/json', ...Auth.getAuthHeaders(), ...options.headers },
      ...options
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Something went wrong');
    return data;
  } catch (error) {
    console.error('API Error:', error);
    throw error;
  }
}

// ---------- Init on DOM Load ----------
document.addEventListener('DOMContentLoaded', () => {
  initNavbar();
});
