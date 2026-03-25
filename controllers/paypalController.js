const https = require('https');

// Helper to generate PayPal access token
async function getPayPalAccessToken() {
  return new Promise((resolve, reject) => {
    const clientId = process.env.PAYPAL_CLIENT_ID;
    const clientSecret = process.env.PAYPAL_CLIENT_SECRET;
    const auth = Buffer.from(`${clientId}:${clientSecret}`).toString('base64');

    const postData = 'grant_type=client_credentials';

    const options = {
      hostname: 'api-m.sandbox.paypal.com',
      path: '/v1/oauth2/token',
      method: 'POST',
      headers: {
        'Authorization': `Basic ${auth}`,
        'Content-Type': 'application/x-www-form-urlencoded',
        'Content-Length': Buffer.byteLength(postData)
      }
    };

    const req = https.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => { data += chunk; });
      res.on('end', () => {
        try {
          const parsed = JSON.parse(data);
          resolve(parsed.access_token);
        } catch (e) {
          reject(new Error('Failed to parse PayPal token response'));
        }
      });
    });

    req.on('error', reject);
    req.write(postData);
    req.end();
  });
}

// Helper to make PayPal API request
function paypalRequest(method, path, accessToken, body = null) {
  return new Promise((resolve, reject) => {
    const postData = body ? JSON.stringify(body) : '';

    const options = {
      hostname: 'api-m.sandbox.paypal.com',
      path: path,
      method: method,
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
        ...(body ? { 'Content-Length': Buffer.byteLength(postData) } : {})
      }
    };

    const req = https.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => { data += chunk; });
      res.on('end', () => {
        try {
          const parsed = data ? JSON.parse(data) : {};
          resolve({ statusCode: res.statusCode, body: parsed });
        } catch (e) {
          resolve({ statusCode: res.statusCode, body: data });
        }
      });
    });

    req.on('error', reject);
    if (body) req.write(postData);
    req.end();
  });
}

// Create PayPal order
exports.createPayPalOrder = async (req, res) => {
  try {
    const { amount, currency = 'USD', items } = req.body;

    const accessToken = await getPayPalAccessToken();

    const orderData = {
      intent: 'CAPTURE',
      purchase_units: [{
        amount: {
          currency_code: currency,
          value: parseFloat(amount).toFixed(2),
          breakdown: {
            item_total: {
              currency_code: currency,
              value: parseFloat(amount).toFixed(2)
            }
          }
        },
        items: items ? items.map(item => ({
          name: item.name.substring(0, 127),
          quantity: String(item.quantity),
          unit_amount: {
            currency_code: currency,
            value: parseFloat(item.price).toFixed(2)
          }
        })) : undefined
      }],
      application_context: {
        brand_name: 'KickSphere',
        landing_page: 'NO_PREFERENCE',
        user_action: 'PAY_NOW',
        return_url: `${req.protocol}://${req.get('host')}/payment-success.html`,
        cancel_url: `${req.protocol}://${req.get('host')}/payment-failed.html`
      }
    };

    const response = await paypalRequest('POST', '/v2/checkout/orders', accessToken, orderData);

    if (response.statusCode === 201 || response.statusCode === 200) {
      res.json(response.body);
    } else {
      console.error('PayPal create order error:', response.body);
      res.status(response.statusCode).json({ message: 'Failed to create PayPal order', details: response.body });
    }
  } catch (error) {
    console.error('PayPal create order error:', error);
    res.status(500).json({ message: 'Error creating PayPal order', error: error.message });
  }
};

// Capture PayPal order (complete payment)
exports.capturePayPalOrder = async (req, res) => {
  try {
    const { orderID } = req.params;
    const accessToken = await getPayPalAccessToken();

    const response = await paypalRequest('POST', `/v2/checkout/orders/${orderID}/capture`, accessToken);

    if (response.statusCode === 201 || response.statusCode === 200) {
      res.json(response.body);
    } else {
      console.error('PayPal capture error:', response.body);
      res.status(response.statusCode).json({ message: 'Failed to capture payment', details: response.body });
    }
  } catch (error) {
    console.error('PayPal capture error:', error);
    res.status(500).json({ message: 'Error capturing PayPal payment', error: error.message });
  }
};
