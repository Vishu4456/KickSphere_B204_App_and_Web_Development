
// KickSphere - Products Page Logic


let allProducts = [];
let currentCategory = '';

document.addEventListener('DOMContentLoaded', () => {
  // Check for category in URL
  const urlParams = new URLSearchParams(window.location.search);
  const urlCategory = urlParams.get('category');
  if (urlCategory) {
    currentCategory = urlCategory;
    document.querySelectorAll('.filter-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.category === urlCategory);
    });
  }

  loadProducts();
  setupFilters();
  setupSearch();
});

async function loadProducts() {
  const grid = document.getElementById('productsGrid');
  grid.innerHTML = '<div class="spinner"></div>';

  try {
    let url = '/api/products';
    if (currentCategory) url += `?category=${currentCategory}`;
    
    allProducts = await apiFetch(url);
    renderProducts(allProducts);
  } catch (error) {
    grid.innerHTML = '<div class="empty-state"><div class="empty-state-icon">!</div><h3>Could not load products</h3><p>Please make sure the server is running.</p></div>';
  }
}

function renderProducts(products) {
  const grid = document.getElementById('productsGrid');

  if (products.length === 0) {
    grid.innerHTML = `
      <div class="empty-state" style="grid-column:1/-1;">
        <div class="empty-state-icon">--</div>
        <h3>No products found</h3>
        <p>Try a different search or category.</p>
        <button class="btn btn-primary" onclick="clearSearch()">Show All Products</button>
      </div>`;
    return;
  }

  grid.innerHTML = products.map((product, i) => `
    <div class="product-card fade-in-up" style="animation-delay:${i * 0.05}s" onclick="window.location.href='product-detail.html?id=${product._id}'">
      <div class="product-card-image">
        <img src="${product.image}" alt="${product.name}" loading="lazy" onerror="this.src='https://via.placeholder.com/400x300?text=No+Image'">
        <span class="product-card-badge">${product.category}</span>
      </div>
      <div class="product-card-body">
        <div class="product-card-brand">${product.brand}</div>
        <h3 class="product-card-name">${product.name}</h3>
        <p style="color:var(--text-muted);font-size:0.85rem;margin-bottom:8px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;">${product.description}</p>
        <div class="product-card-footer">
          <span class="product-card-price">${formatPrice(product.price)}</span>
          <div class="product-card-sizes">
            ${product.sizes.slice(0, 3).map(s => `<span>${s}</span>`).join('')}
            ${product.sizes.length > 3 ? `<span>+${product.sizes.length - 3}</span>` : ''}
          </div>
        </div>
        <div style="margin-top:8px">
          <span class="${product.stock > 0 ? 'stock-info' : 'stock-info out-of-stock'}" style="font-size:0.8rem;">
            ${product.stock > 0 ? `In stock (${product.stock})` : 'Out of stock'}
          </span>
        </div>
      </div>
    </div>
  `).join('');
}

function setupFilters() {
  document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentCategory = btn.dataset.category;
      loadProducts();
    });
  });
}

function setupSearch() {
  const input = document.getElementById('searchInput');
  input.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') searchProducts();
  });
}

async function searchProducts() {
  const query = document.getElementById('searchInput').value.trim();
  if (!query) {
    loadProducts();
    return;
  }

  const grid = document.getElementById('productsGrid');
  grid.innerHTML = '<div class="spinner"></div>';

  try {
    const results = await apiFetch(`/api/products/search?q=${encodeURIComponent(query)}`);
    renderProducts(results);
  } catch (error) {
    grid.innerHTML = '<div class="empty-state"><div class="empty-state-icon">!</div><h3>Search failed</h3><p>Please try again.</p></div>';
  }
}

function clearSearch() {
  document.getElementById('searchInput').value = '';
  currentCategory = '';
  document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.category === '');
  });
  loadProducts();
}
