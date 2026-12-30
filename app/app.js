const app = document.getElementById('app');

const restaurants = {
  'Spice Route': {
    dishes: [
      { name: 'Paneer rice bowl', price: 250 },
      { name: 'Butter naan', price: 100 },
      { name: 'Veg biryani', price: 220, soldOut: true }
    ]
  },
  'Green Bowl': {
    dishes: [{ name: 'Sprout salad', price: 200 }]
  },
  'Lakeside Grill': { outsideArea: true, dishes: [] }
};

let cart = [];
let cartRestaurant = null;
let coupon = null;
let couponMessage = '';
let alertText = '';
let order = null;
let paymentFails = false;
let payClickTimer = null;

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[char]);
}

function setAlert(text) {
  alertText = text;
}

function renderSignIn() {
  app.innerHTML = `
    <h1>Sign in</h1>
    <label for="otp">OTP</label>
    <input id="otp" name="OTP" aria-label="OTP">
    <button type="button" id="sign-in">Sign in</button>
    <div role="alert">${escapeHtml(alertText)}</div>
  `;
  document.getElementById('sign-in').addEventListener('click', () => {
    const otp = document.getElementById('otp').value;
    if (otp === '1234') {
      setAlert('');
      renderRestaurants();
    } else {
      setAlert('That OTP is wrong or expired');
      renderSignIn();
    }
  });
}

function renderRestaurants() {
  app.innerHTML = `
    <h1>Restaurants</h1>
    ${Object.entries(restaurants).map(([name, restaurant]) =>
      `<button type="button" data-restaurant="${escapeHtml(name)}" ${restaurant.outsideArea ? 'disabled' : ''}>${escapeHtml(name)}${restaurant.outsideArea ? ' - outside delivery area' : ''}</button>`
    ).join('')}
    <p><button type="button" id="open-cart">Open cart</button></p>
    <div role="alert">${escapeHtml(alertText)}</div>
  `;
  app.querySelectorAll('[data-restaurant]').forEach(button => {
    button.addEventListener('click', () => renderRestaurant(button.dataset.restaurant));
  });
  document.getElementById('open-cart').addEventListener('click', renderCart);
}

function renderRestaurant(name) {
  const restaurant = restaurants[name];
  app.innerHTML = `
    <h1>${escapeHtml(name)}</h1>
    ${restaurant.dishes.map(dish => `
      <p>
        ${escapeHtml(dish.name)} - ₹${dish.price}
        <button type="button" ${dish.soldOut ? 'disabled' : ''} data-dish="${escapeHtml(dish.name)}">
          ${dish.soldOut ? 'Sold out' : `Add ${escapeHtml(dish.name)}`}
        </button>
      </p>
    `).join('')}
    <button type="button" id="open-cart">Open cart</button>
    <button type="button" id="restaurants">Back</button>
    <div role="alert">${escapeHtml(alertText)}</div>
  `;
  app.querySelectorAll('[data-dish]').forEach(button => {
    if (button.disabled) return;
    button.addEventListener('click', () => addDish(name, button.dataset.dish));
  });
  document.getElementById('open-cart').addEventListener('click', renderCart);
  document.getElementById('restaurants').addEventListener('click', renderRestaurants);
}

function addDish(restaurantName, dishName) {
  if (cartRestaurant && cartRestaurant !== restaurantName) {
    setAlert('Replace it?');
  } else {
    cartRestaurant = restaurantName;
    const dish = restaurants[restaurantName].dishes.find(item => item.name === dishName);
    cart.push({ ...dish, restaurant: restaurantName });
  }
  renderRestaurant(restaurantName);
}

function calculateSubtotal() {
  return cart.reduce((sum, item) => sum + item.price, 0);
}

function calculateTotal() {
  let total = calculateSubtotal() + (cart.length ? 40 : 0);
  if (coupon === 'SAVE20') total = Math.max(0, total - Math.min(100, total * 0.2));
  return total;
}

function renderCart() {
  const subtotal = calculateSubtotal();
  const total = calculateTotal();
  const minimumBlocked = subtotal > 0 && subtotal < 150;
  if (minimumBlocked) setAlert('Minimum order is ₹150');

  app.innerHTML = `
    <h1>Cart</h1>
    ${cart.map(item => `<p>${escapeHtml(item.name)} - ₹${item.price}</p>`).join('')}
    <p>Subtotal: ₹${subtotal}</p>
    <p>Delivery fee: ₹${cart.length ? 40 : 0}</p>
    <p>Total: <span data-testid="total">₹${total}</span></p>
    <label for="coupon">Coupon code</label>
    <input id="coupon" name="Coupon code" aria-label="Coupon code">
    <button type="button" id="apply-coupon">Apply coupon</button>
    <p data-testid="coupon-message">${escapeHtml(couponMessage)}</p>
    <button type="button" id="pay" ${minimumBlocked ? 'disabled' : ''}>Proceed to pay</button>
    <button type="button" id="restaurants">Back</button>
    <div role="alert">${escapeHtml(alertText)}</div>
  `;

  document.getElementById('apply-coupon').addEventListener('click', () => {
    const code = document.getElementById('coupon').value;
    if (code === 'SAVE20') {
      coupon = code;
      couponMessage = '';
    } else {
      coupon = null;
      couponMessage = 'That coupon is not valid.';
    }
    renderCart();
  });
  document.getElementById('pay').addEventListener('click', renderCheckout);
  document.getElementById('restaurants').addEventListener('click', renderRestaurants);
}

function renderCheckout() {
  app.innerHTML = `
    <h1>Checkout</h1>
    <label><input type="checkbox" id="fail-payment"> Make payment fail</label>
    <button type="button" id="pay-order">Pay ₹${calculateTotal()}</button>
    <div role="alert">${escapeHtml(alertText)}</div>
  `;
  document.getElementById('fail-payment').addEventListener('change', event => {
    paymentFails = event.target.checked;
  });
  document.getElementById('pay-order').addEventListener('click', event => {
    if (paymentFails) {
      setAlert('No order was placed');
      renderCheckout();
      return;
    }
    if (!order) order = { number: 1, status: 'Placed' };
    renderOrder();
  });
}

function renderOrder() {
  app.innerHTML = `
    <h1 data-testid="order-number">Order #${order.number}</h1>
    <p>Status: <span data-testid="order-status">${order.status}</span></p>
    <button type="button" id="next-status">Next status</button>
    <button type="button" id="cancel-order" ${order.status === 'Preparing' || order.status === 'Cancelled' ? 'disabled' : ''}>Cancel order</button>
    <div role="alert">${escapeHtml(alertText)}</div>
  `;
  document.getElementById('next-status').addEventListener('click', () => {
    const statuses = ['Placed', 'Accepted', 'Preparing', 'Picked up', 'Delivered'];
    const index = statuses.indexOf(order.status);
    if (index >= 0 && index < statuses.length - 1) order.status = statuses[index + 1];
    renderOrder();
  });
  document.getElementById('cancel-order').addEventListener('click', () => {
    if (order.status === 'Placed' || order.status === 'Accepted') {
      order.status = 'Cancelled';
      renderOrder();
    }
  });
}

renderSignIn();
