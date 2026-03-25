
// KickSphere - Checkout Page with PayPal Integration


let paypalLoaded = false;

document.addEventListener('DOMContentLoaded', () => {
  renderCheckout();
});

function renderCheckout() {
  const container = document.getElementById('checkoutContent');
  const items = Cart.getItems();

  if (items.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <div class="empty-state-icon">--</div>
        <h3>Your cart is empty</h3>
        <p>Add some awesome shoes to your cart first!</p>
        <a href="products.html" class="btn btn-primary btn-lg">Shop Now</a>
      </div>`;
    return;
  }

  const subtotal = Cart.getTotal();
  const shipping = 0;
  const total = subtotal + shipping;

  container.innerHTML = `
    <div class="checkout-layout">
      <div>
        <h3 style="font-family:'Outfit',sans-serif;font-weight:700;margin-bottom:20px;">Cart Items (${items.length})</h3>
        <div class="cart-items" id="cartItems">
          ${items.map(item => `
            <div class="cart-item fade-in-up">
              <div class="cart-item-image">
                <img src="${item.image}" alt="${item.name}" onerror="this.src='https://via.placeholder.com/100?text=No+Image'">
              </div>
              <div class="cart-item-info">
                <div class="cart-item-name">${item.name}</div>
                <div class="cart-item-meta">${item.brand} · Size ${item.size}</div>
                <div class="cart-item-qty">
                  <button class="qty-btn" onclick="updateQty('${item.productId}', ${item.size}, ${item.quantity - 1})">−</button>
                  <span style="font-weight:600;min-width:24px;text-align:center;">${item.quantity}</span>
                  <button class="qty-btn" onclick="updateQty('${item.productId}', ${item.size}, ${item.quantity + 1})">+</button>
                </div>
              </div>
              <div style="text-align:right;">
                <div class="cart-item-price">${formatPrice(item.price * item.quantity)}</div>
                <div class="cart-item-remove" onclick="removeItem('${item.productId}', ${item.size})" title="Remove">x</div>
              </div>
            </div>
          `).join('')}
        </div>
      </div>

      <div class="order-summary">
        <div class="glass-card">
          <h3 style="font-family:'Outfit',sans-serif;font-weight:700;margin-bottom:20px;">Order Summary</h3>
          
          <div class="summary-row">
            <span>Subtotal</span>
            <span>${formatPrice(subtotal)}</span>
          </div>
          <div class="summary-row">
            <span>Shipping</span>
            <span style="color:var(--success)">Free</span>
          </div>
          <div class="summary-row total">
            <span>Total</span>
            <span>${formatPrice(total)}</span>
          </div>

          <div style="margin-top:24px;">
            <h4 style="font-size:0.95rem;font-weight:600;margin-bottom:16px;">Shipping Information</h4>
            <div class="form-group">
              <input type="text" id="customerName" class="form-control" placeholder="Full Name" required>
            </div>
            <div class="form-group">
              <input type="email" id="customerEmail" class="form-control" placeholder="Email Address" required>
            </div>
            <div class="form-group">
              <input type="text" id="shippingStreet" class="form-control" placeholder="Street Address">
            </div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
              <div class="form-group">
                <input type="text" id="shippingCity" class="form-control" placeholder="City">
              </div>
              <div class="form-group">
                <input type="text" id="shippingState" class="form-control" placeholder="State">
              </div>
            </div>
            <div class="form-group">
              <input type="text" id="shippingZip" class="form-control" placeholder="ZIP Code">
            </div>
          </div>

          <div id="paypal-button-container"></div>
          
          <p style="text-align:center;color:var(--text-muted);font-size:0.8rem;margin-top:16px;">
            Payments secured by PayPal
          </p>
        </div>
      </div>
    </div>
  `;

  // Load PayPal SDK
  loadPayPalSDK();
}

async function loadPayPalSDK() {
  if (paypalLoaded) {
    initPayPalButtons();
    return;
  }

  try {
    const config = await apiFetch('/api/config/paypal');
    const script = document.createElement('script');
    script.src = `https://www.paypal.com/sdk/js?client-id=${config.clientId}&currency=USD`;
    script.onload = () => {
      paypalLoaded = true;
      initPayPalButtons();
    };
    script.onerror = () => {
      document.getElementById('paypal-button-container').innerHTML = 
        '<p style="color:var(--danger);text-align:center;">Failed to load PayPal. Please refresh the page.</p>';
    };
    document.head.appendChild(script);
  } catch (error) {
    document.getElementById('paypal-button-container').innerHTML = 
      '<p style="color:var(--danger);text-align:center;">Failed to load payment configuration.</p>';
  }
}

function initPayPalButtons() {
  const container = document.getElementById('paypal-button-container');
  if (!container) return;
  container.innerHTML = '';

  paypal.Buttons({
    style: {
      layout: 'vertical',
      color: 'blue',
      shape: 'pill',
      label: 'paypal'
    },

    createOrder: async function(data, actions) {
      const customerName = document.getElementById('customerName').value.trim();
      const customerEmail = document.getElementById('customerEmail').value.trim();

      if (!customerName || !customerEmail) {
        showToast('Please fill in your name and email', 'error');
        throw new Error('Missing customer info');
      }

      const items = Cart.getItems();
      const total = Cart.getTotal();

      try {
        const orderData = await apiFetch('/api/paypal/create-order', {
          method: 'POST',
          body: JSON.stringify({
            amount: total,
            items: items.map(item => ({
              name: item.name,
              quantity: item.quantity,
              price: item.price
            }))
          })
        });

        return orderData.id;
      } catch (error) {
        showToast('Failed to create payment order', 'error');
        throw error;
      }
    },

    onApprove: async function(data, actions) {
      try {
        // Show loading
        document.getElementById('paypal-button-container').innerHTML = 
          '<div style="text-align:center;padding:20px;"><div class="spinner"></div><p style="margin-top:12px;color:var(--text-muted);">Processing payment...</p></div>';

        // Capture payment
        const captureData = await apiFetch(`/api/paypal/capture-order/${data.orderID}`, {
          method: 'POST'
        });

        // Create order in our database
        const items = Cart.getItems();
        const orderPayload = {
          products: items.map(item => ({
            product: item.productId,
            name: item.name,
            quantity: item.quantity,
            size: item.size,
            price: item.price,
            image: item.image
          })),
          totalAmount: Cart.getTotal(),
          customerName: document.getElementById('customerName').value.trim(),
          customerEmail: document.getElementById('customerEmail').value.trim(),
          shippingAddress: {
            street: document.getElementById('shippingStreet').value.trim(),
            city: document.getElementById('shippingCity').value.trim(),
            state: document.getElementById('shippingState').value.trim(),
            zipCode: document.getElementById('shippingZip').value.trim()
          },
          paypalOrderId: data.orderID,
          paypalPayerId: data.payerID,
          paymentStatus: 'completed'
        };

        const savedOrder = await apiFetch('/api/orders', {
          method: 'POST',
          body: JSON.stringify(orderPayload)
        });

        // Clear cart and redirect to success
        Cart.clear();

        // Store order info for success page
        sessionStorage.setItem('lastOrder', JSON.stringify({
          orderId: savedOrder._id,
          paypalOrderId: data.orderID,
          totalAmount: savedOrder.totalAmount,
          customerName: savedOrder.customerName,
          customerEmail: savedOrder.customerEmail,
          itemCount: items.length
        }));

        window.location.href = 'payment-success.html';

      } catch (error) {
        console.error('Payment capture error:', error);
        sessionStorage.setItem('paymentError', error.message || 'Payment processing failed');
        window.location.href = 'payment-failed.html';
      }
    },

    onCancel: function(data) {
      showToast('Payment was cancelled', 'info');
    },

    onError: function(err) {
      console.error('PayPal error:', err);
      sessionStorage.setItem('paymentError', 'An error occurred during payment processing. Please try again.');
      window.location.href = 'payment-failed.html';
    }
  }).render('#paypal-button-container');
}

function updateQty(productId, size, newQty) {
  if (newQty < 1) {
    removeItem(productId, size);
    return;
  }
  Cart.updateQuantity(productId, size, newQty);
  renderCheckout();
}

function removeItem(productId, size) {
  Cart.removeItem(productId, size);
  showToast('Item removed from cart', 'info');
  renderCheckout();
}
