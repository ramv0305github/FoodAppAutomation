const { Given, When, Then } = require('@cucumber/cucumber');
const { expect } = require('@playwright/test');

Given('I am on the sign in screen', async function () {
  await this.app.open(this.baseUrl);
});

Given('I am signed in', async function () {
  await this.app.open(this.baseUrl);
  await this.app.signIn('1234');
});

Given('I have a cart ready for payment', async function () {
  await this.app.openRestaurant('Spice Route');
  await this.app.addDish('Paneer rice bowl', 2);
  await this.app.openCart();
  await this.app.button('Proceed to pay').click();
});

When('I sign in with OTP {string}', async function (otp) {
  await this.app.signIn(otp);
});

When('I open the restaurant {string}', async function (name) {
  await this.app.openRestaurant(name);
});

When('I add {int} {string} from {string}', async function (qty, dish, restaurant) {
  await this.app.openRestaurant(restaurant);
  await this.app.addDish(dish, qty);
});

When('I open the cart', async function () {
  await this.app.openCart();
});

When('I apply the coupon {string}', async function (code) {
  await this.app.applyCoupon(code);
});

When('I pay', async function () {
  await this.app.pay();
});

When('I make the payment fail', async function () {
  await this.page.getByRole('checkbox').check();
});

When('I tap pay twice', async function () {
  await this.app.button(/^Pay /).dblclick();
});

When('I cancel the order', async function () {
  await this.app.button('Cancel order').click();
});

When('the order reaches {string}', async function (target) {
  await expect(this.app.status()).toHaveText('Placed');

  for (const status of ['Accepted', 'Preparing', 'Picked up', 'Delivered']) {
    await this.app.nextStatus();
    if (status === target) return;
  }

  throw new Error(`Unknown status: ${target}`);
});

Then('I see the restaurant list', async function () {
  await expect(this.page.getByRole('heading', { name: 'Restaurants' })).toBeVisible();
});

Then('I see the alert {string}', async function (text) {
  await expect(this.app.alert()).toContainText(text);
});

Then('the restaurant {string} cannot be opened', async function (name) {
  await expect(this.app.button(new RegExp(`^${name}`))).toBeDisabled();
});

Then('the total is {string}', async function (amount) {
  await expect(this.app.total()).toHaveText(amount);
});

Then('payment is allowed', async function () {
  await expect(this.app.button('Proceed to pay')).toBeEnabled();
});

Then('payment is blocked', async function () {
  await expect(this.app.button('Proceed to pay')).toBeDisabled();
  await expect(this.app.alert()).toContainText('Minimum order');
});

Then('I see the coupon message {string}', async function (text) {
  await expect(this.app.couponMessage()).toHaveText(text);
});

Then('the dish {string} is sold out', async function (dish) {
  await expect(this.app.dishButton(dish)).toBeDisabled();
  await expect(this.app.dishButton(dish)).toHaveText('Sold out');
});

Then('the order status is {string}', async function (status) {
  await expect(this.app.status()).toHaveText(status);
});

Then('the order number is {int}', async function (n) {
  await expect(this.app.orderNumber()).toHaveText(`Order #${n}`);
});

Then('the order moves through {string}', async function (list) {
  for (const [i, status] of list.split(', ').entries()) {
    if (i > 0) await this.app.nextStatus();
    await expect(this.app.status()).toHaveText(status);
  }
});

Then('cancellation is not possible', async function () {
  await expect(this.app.button('Cancel order')).toBeDisabled();
});
