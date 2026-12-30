const { Before, After, setWorldConstructor, setDefaultTimeout } = require('@cucumber/cucumber');
const { chromium } = require('playwright');

setDefaultTimeout(30_000);

class CustomWorld {
  constructor() {
    this.baseUrl = 'http://127.0.0.1:4173';
    this.app = this;
  }

  async open(url) {
    await this.page.goto(url);
  }

  async signIn(otp) {
    await this.page.getByRole('textbox', { name: 'OTP' }).fill(otp);
    await this.page.getByRole('button', { name: 'Sign in' }).click();
  }

  async openRestaurant(name) {
    const restaurantButton = this.page.getByRole('button', { name: new RegExp(`^${name}`) });
    if (!(await restaurantButton.isVisible().catch(() => false))) {
      const backButton = this.page.getByRole('button', { name: 'Back' });
      if (await backButton.isVisible().catch(() => false)) {
        await backButton.click();
      }
    }
    await restaurantButton.click();
  }

  async addDish(dish, quantity) {
    for (let i = 0; i < quantity; i++) {
      await this.page.getByRole('button', { name: `Add ${dish}` }).click();
    }
  }

  async openCart() {
    await this.page.getByRole('button', { name: 'Open cart' }).click();
  }

  async applyCoupon(code) {
    await this.page.getByRole('textbox', { name: 'Coupon code' }).fill(code);
    await this.page.getByRole('button', { name: 'Apply coupon' }).click();
  }

  async pay() {
    await this.page.getByRole('button', { name: /^Pay / }).click();
  }

  async nextStatus() {
    await this.page.getByRole('button', { name: 'Next status' }).click();
  }

  button(name) {
    return this.page.getByRole('button', { name });
  }

  alert() {
    return this.page.locator('[role="alert"]');
  }

  total() {
    return this.page.locator('[data-testid="total"]');
  }

  couponMessage() {
    return this.page.locator('[data-testid="coupon-message"]');
  }

  dishButton(dish) {
    return this.page.getByRole('button', { name: new RegExp(`^Add ${dish}|^Sold out`) });
  }

  status() {
    return this.page.locator('[data-testid="order-status"]');
  }

  orderNumber() {
    return this.page.locator('[data-testid="order-number"]');
  }
}

setWorldConstructor(CustomWorld);

Before(async function () {
  this.browser = await chromium.launch({
    headless: process.env.HEADLESS !== 'false'
  });
  this.page = await this.browser.newPage({ viewport: { width: 1280, height: 800 } });
});

After(async function () {
  if (this.browser) await this.browser.close();
});
