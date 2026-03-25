
// KickSphere - Cart Page Logic


document.addEventListener('DOMContentLoaded', () => {
  renderCart();
});

function renderCart() {
  const container = document.getElementById('cartContent');
  const items = Cart.getItems();

  if (items.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <div class="empty-state-icon">--</div>
        <h3>Your cart is empty</h3>
        <p>Add some awesome shoes to your cart and come back here!</p>
        <a href="products.html" class="btn btn-primary btn-lg">Shop Now</a>
      </div>`;
    return;
  }

  const subtotal = Cart.getTotal();

  container.innerHTML = `
    <div class="checkout-layout">
      <div>
        <h3 style="font-family:'Outfit',sans-serif;font-weight:700;margin-bottom:20px;">Cart Items (${items.length})</h3>
        <div class="cart-items">
          ${items.map(item => `
            <div class="cart-item fade-in-up">
              <div class="cart-item-image">
                <img src="${item.image}" alt="${item.name}" onerror="this.src='https://via.placeholder.com/100?text=No+Image'">
              </div>
              <div class="cart-item-info">
                <div class="cart-item-name">${item.name}</div>
                <div class="cart-item-meta">${item.brand} | Size ${item.size}</div>
                <div class="cart-item-qty">
                  <button class="qty-btn" onclick="changeQty('${item.productId}', ${item.size}, ${item.quantity - 1})">-</button>
                  <span style="font-weight:600;min-width:24px;text-align:center;">${item.quantity}</span>
                  <button class="qty-btn" onclick="changeQty('${item.productId}', ${item.size}, ${item.quantity + 1})">+</button>
                </div>
              </div>
              <div style="text-align:right;">
                <div class="cart-item-price">${formatPrice(item.price * item.quantity)}</div>
                <div class="cart-item-remove" onclick="removeCartItem('${item.productId}', ${item.size})" title="Remove">x</div>
              </div>
            </div>
          `).join('')}
        </div>
      </div>

      <div class="order-summary">
        <div class="glass-card">
          <h3 style="font-family:'Outfit',sans-serif;font-weight:700;margin-bottom:20px;">Order Summary</h3>
          <div class="summary-row">
            <span>Subtotal (${items.reduce((c,i) => c+i.quantity, 0)} items)</span>
            <span>${formatPrice(subtotal)}</span>
          </div>
          <div class="summary-row">
            <span>Shipping</span>
            <span style="color:var(--success)">Free</span>
          </div>
          <div class="summary-row total">
            <span>Total</span>
            <span>${formatPrice(subtotal)}</span>
          </div>
          <a href="checkout.html" class="btn btn-primary btn-lg" style="width:100%;justify-content:center;margin-top:20px;">
            Proceed to Checkout
          </a>
          <button onclick="clearCart()" class="btn btn-secondary" style="width:100%;justify-content:center;margin-top:10px;">
            Clear Cart
          </button>
        </div>
      </div>
    </div>
  `;
}

function changeQty(productId, size, newQty) {
  if (newQty < 1) {
    removeCartItem(productId, size);
    return;
  }
  Cart.updateQuantity(productId, size, newQty);
  renderCart();
}

function removeCartItem(productId, size) {
  Cart.removeItem(productId, size);
  showToast('Item removed from cart', 'info');
  renderCart();
}

function clearCart() {
  Cart.clear();
  showToast('Cart cleared', 'info');
  renderCart();
}
