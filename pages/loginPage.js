import { BasePage } from './basePage.js';

export class LoginPage extends BasePage {
  constructor(page) {
    super(page);
    this.heading = page.locator('[data-marker="login-header"]').getByRole('heading');
  }
}
