
// KickSphere - Product Detail Page


let currentProduct = null;
let selectedSize = null;

document.addEventListener('DOMContentLoaded', async () => {
  const urlParams = new URLSearchParams(window.location.search);
  const productId = urlParams.get('id');

  if (!productId) {
    document.getElementById('productDetail').innerHTML = `
      <div style="grid-column:1/-1;text-align:center;padding:100px 0;">
        <div class="empty-state">
          <div class="empty-state-icon">?</div>
          <h3>No product selected</h3>
          <p>Please select a product from our catalog.</p>
          <a href="products.html" class="btn btn-primary">Browse Products</a>
        </div>
      </div>`;
    return;
  }

  try {
    currentProduct = await apiFetch(`/api/products/${productId}`);
    renderProductDetail(currentProduct);
    document.title = `${currentProduct.name} | KickSphere`;
  } catch (error) {
    document.getElementById('productDetail').innerHTML = `
      <div style="grid-column:1/-1;text-align:center;padding:100px 0;">
        <div class="empty-state">
          <div class="empty-state-icon">!</div>
          <h3>Product not found</h3>
          <p>This product may have been removed.</p>
          <a href="products.html" class="btn btn-primary">Back to Products</a>
        </div>
      </div>`;
  }
});

function renderProductDetail(product) {
  const container = document.getElementById('productDetail');

  container.innerHTML = `
    <div class="product-detail-image fade-in-up">
      <img src="${product.image}" alt="${product.name}" onerror="this.src='https://via.placeholder.com/600x600?text=No+Image'">
    </div>
    <div class="product-detail-info fade-in-up" style="animation-delay:0.15s;">
      <a href="products.html" style="color:var(--text-muted);font-size:0.9rem;display:inline-flex;align-items:center;gap:6px;margin-bottom:20px;">← Back to Products</a>
      <div class="product-detail-brand">${product.brand}</div>
      <h1 class="product-detail-name">${product.name}</h1>
      <div class="product-detail-price">${formatPrice(product.price)}</div>
      <p class="product-detail-desc">${product.description}</p>
      
      <div class="size-selector">
        <span class="size-selector-label">Select Size</span>
        <div class="size-options" id="sizeOptions">
          ${product.sizes.map(size => `
            <div class="size-option" onclick="selectSize(${size}, this)" data-size="${size}">
              ${size}
            </div>
          `).join('')}
        </div>
      </div>

      <div class="product-detail-actions">
        <button class="btn btn-primary btn-lg" onclick="addToCart()" id="addToCartBtn">
          Add to Cart
        </button>
        <button class="btn btn-secondary btn-lg" onclick="buyNow()">
          Buy Now
        </button>
      </div>

      <div class="${product.stock > 0 ? 'stock-info' : 'stock-info out-of-stock'}">
        ${product.stock > 0 
          ? `${product.stock} items in stock` 
          : 'Out of stock'}
      </div>

      <div class="glass-card" style="margin-top:32px;">
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px;">
          <div style="text-align:center;">
            <div style="font-size:1.5rem;margin-bottom:4px;">Free</div>
            <div style="font-size:0.85rem;color:var(--text-muted);">Free Shipping</div>
          </div>
          <div style="text-align:center;">
            <div style="font-size:1.5rem;margin-bottom:4px;">30d</div>
            <div style="font-size:0.85rem;color:var(--text-muted);">30 Day Returns</div>
          </div>
          <div style="text-align:center;">
            <div style="font-size:1.5rem;margin-bottom:4px;">Sec</div>
            <div style="font-size:0.85rem;color:var(--text-muted);">Secure Payment</div>
          </div>
          <div style="text-align:center;">
            <div style="font-size:1.5rem;margin-bottom:4px;">OK</div>
            <div style="font-size:0.85rem;color:var(--text-muted);">Authentic Product</div>
          </div>
        </div>
      </div>
    </div>
  `;
}

function selectSize(size, el) {
  selectedSize = size;
  document.querySelectorAll('.size-option').forEach(opt => opt.classList.remove('selected'));
  el.classList.add('selected');
}

function addToCart() {
  if (!selectedSize) {
    showToast('Please select a size first', 'error');
    return;
  }
  if (currentProduct.stock <= 0) {
    showToast('This product is out of stock', 'error');
    return;
  }
  Cart.addItem(currentProduct, selectedSize);
}

function buyNow() {
  if (!selectedSize) {
    showToast('Please select a size first', 'error');
    return;
  }
  if (currentProduct.stock <= 0) {
    showToast('This product is out of stock', 'error');
    return;
  }
  Cart.addItem(currentProduct, selectedSize);
  window.location.href = 'checkout.html';
}
