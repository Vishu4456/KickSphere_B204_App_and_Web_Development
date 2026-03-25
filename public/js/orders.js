
// KickSphere - Orders History Page


document.addEventListener('DOMContentLoaded', () => {
  loadOrders();
});

async function loadOrders() {
  const container = document.getElementById('ordersContent');

  try {
    const orders = await apiFetch('/api/orders');

    if (orders.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          <div class="empty-state-icon">--</div>
          <h3>No orders yet</h3>
          <p>You haven't placed any orders yet. Start shopping to see your order history here!</p>
          <a href="products.html" class="btn btn-primary btn-lg">Start Shopping</a>
        </div>`;
      return;
    }

    container.innerHTML = `
      <div style="overflow-x:auto;">
        <table class="orders-table">
          <thead>
            <tr>
              <th>Order ID</th>
              <th>Date</th>
              <th>Items</th>
              <th>Customer</th>
              <th>Total</th>
              <th>Payment</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            ${orders.map(order => `
              <tr class="fade-in-up">
                <td>
                  <span style="font-family:monospace;font-size:0.8rem;color:var(--accent-light);">
                    ${order._id.slice(-8).toUpperCase()}
                  </span>
                </td>
                <td>
                  <div style="font-size:0.9rem;">${new Date(order.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</div>
                  <div style="font-size:0.75rem;color:var(--text-muted);">${new Date(order.createdAt).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}</div>
                </td>
                <td>
                  <div style="display:flex;flex-direction:column;gap:4px;">
                    ${order.products.map(item => `
                      <div style="display:flex;align-items:center;gap:8px;">
                        <img src="${item.image || (item.product && item.product.image) || 'https://via.placeholder.com/30'}" 
                             style="width:30px;height:30px;border-radius:4px;object-fit:cover;" 
                             onerror="this.src='https://via.placeholder.com/30?text=?'">
                        <div>
                          <div style="font-size:0.85rem;font-weight:500;">${item.name || (item.product && item.product.name) || 'Product'}</div>
                          <div style="font-size:0.7rem;color:var(--text-muted);">Size ${item.size} × ${item.quantity}</div>
                        </div>
                      </div>
                    `).join('')}
                  </div>
                </td>
                <td>
                  <div style="font-size:0.9rem;">${order.customerName}</div>
                  <div style="font-size:0.75rem;color:var(--text-muted);">${order.customerEmail}</div>
                </td>
                <td>
                  <span style="font-weight:700;font-size:1rem;">$${parseFloat(order.totalAmount).toFixed(2)}</span>
                </td>
                <td>
                  <span class="status-badge ${order.paymentStatus}">
                    ${order.paymentStatus === 'completed' ? '+' : order.paymentStatus === 'failed' ? 'x' : '-'}
                    ${order.paymentStatus.charAt(0).toUpperCase() + order.paymentStatus.slice(1)}
                  </span>
                </td>
                <td>
                  <span class="status-badge ${order.orderStatus}">
                    ${order.orderStatus.charAt(0).toUpperCase() + order.orderStatus.slice(1)}
                  </span>
                </td>
                <td>
                  <button class="btn btn-sm btn-secondary" onclick="viewOrderDetail('${order._id}')">
                    View
                  </button>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    `;
  } catch (error) {
    container.innerHTML = `
      <div class="empty-state">
        <div class="empty-state-icon">!</div>
        <h3>Could not load orders</h3>
        <p>Please make sure the server is running and try again.</p>
      </div>`;
  }
}

function viewOrderDetail(orderId) {
  // Show modal with order details
  const overlay = document.createElement('div');
  overlay.className = 'modal-overlay active';
  overlay.onclick = (e) => { if (e.target === overlay) overlay.remove(); };

  overlay.innerHTML = `
    <div class="modal">
      <div class="modal-header">
        <h3 class="modal-title">Order Details</h3>
        <span class="modal-close" onclick="this.closest('.modal-overlay').remove()">x</span>
      </div>
      <div style="text-align:center;padding:20px;">
        <div class="spinner"></div>
      </div>
    </div>
  `;

  document.body.appendChild(overlay);

  // Fetch order details
  apiFetch(`/api/orders/${orderId}`).then(order => {
    const modal = overlay.querySelector('.modal');
    modal.innerHTML = `
      <div class="modal-header">
        <h3 class="modal-title">Order Details</h3>
        <span class="modal-close" onclick="this.closest('.modal-overlay').remove()">x</span>
      </div>
      <div style="max-height:60vh;overflow-y:auto;">
        <div class="detail-row" style="display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid var(--bg-glass-border);">
          <span style="color:var(--text-muted);">Order ID</span>
          <span style="font-family:monospace;font-size:0.85rem;">${order._id}</span>
        </div>
        <div class="detail-row" style="display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid var(--bg-glass-border);">
          <span style="color:var(--text-muted);">PayPal ID</span>
          <span style="font-family:monospace;font-size:0.85rem;">${order.paypalOrderId || 'N/A'}</span>
        </div>
        <div class="detail-row" style="display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid var(--bg-glass-border);">
          <span style="color:var(--text-muted);">Date</span>
          <span>${new Date(order.createdAt).toLocaleString()}</span>
        </div>
        <div class="detail-row" style="display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid var(--bg-glass-border);">
          <span style="color:var(--text-muted);">Customer</span>
          <span>${order.customerName}</span>
        </div>
        <div class="detail-row" style="display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid var(--bg-glass-border);">
          <span style="color:var(--text-muted);">Email</span>
          <span>${order.customerEmail}</span>
        </div>
        ${order.shippingAddress ? `
          <div class="detail-row" style="display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid var(--bg-glass-border);">
            <span style="color:var(--text-muted);">Shipping</span>
            <span style="text-align:right;">${[order.shippingAddress.street, order.shippingAddress.city, order.shippingAddress.state, order.shippingAddress.zipCode].filter(Boolean).join(', ') || 'N/A'}</span>
          </div>
        ` : ''}
        
        <h4 style="margin:16px 0 8px;font-size:0.9rem;">Items:</h4>
        ${order.products.map(item => `
          <div style="display:flex;align-items:center;gap:12px;padding:8px 0;border-bottom:1px solid var(--bg-glass-border);">
            <img src="${item.image || 'https://via.placeholder.com/40'}" style="width:40px;height:40px;border-radius:6px;object-fit:cover;" onerror="this.src='https://via.placeholder.com/40?text=?'">
            <div style="flex:1;">
              <div style="font-weight:500;font-size:0.9rem;">${item.name || 'Product'}</div>
              <div style="font-size:0.75rem;color:var(--text-muted);">Size ${item.size} × ${item.quantity}</div>
            </div>
            <div style="font-weight:600;">$${(item.price * item.quantity).toFixed(2)}</div>
          </div>
        `).join('')}
        
        <div style="display:flex;justify-content:space-between;padding:16px 0 0;margin-top:8px;font-size:1.1rem;font-weight:700;">
          <span>Total</span>
          <span style="color:var(--success);">$${parseFloat(order.totalAmount).toFixed(2)}</span>
        </div>
      </div>
    `;
  }).catch(err => {
    overlay.querySelector('.modal').innerHTML = `
      <div class="modal-header">
        <h3 class="modal-title">Error</h3>
        <span class="modal-close" onclick="this.closest('.modal-overlay').remove()">x</span>
      </div>
      <p style="color:var(--danger);">Failed to load order details.</p>
    `;
  });
}
