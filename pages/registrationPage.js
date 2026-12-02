import { BasePage } from './basePage.js';

export class RegistrationPage extends BasePage {
  constructor(page) {
    super(page);
    this.firstName = page.locator('[data-marker="first-name-input"]');
    this.lastName = page.locator('[data-marker="last-name-input"]');
    this.email = page.locator('[data-marker="email-input"]');
    this.password = page.locator('[data-marker="password-input"]');
    this.confirmPassword = page.locator('[data-marker="confirm-password-input"]');
    this.birthdate = page.locator('[data-marker="birthdate-input"]');
    this.submitButton = page.getByRole('button', { name: 'Зарегистрироваться', exact: true });
  }

  async fill(user) {
    await this.firstName.fill(user.firstName);
    await this.lastName.fill(user.lastName);
    await this.email.fill(user.email);
    await this.password.fill(user.password);
    await this.confirmPassword.fill(user.password);
    await this.birthdate.fill(user.birthdate);
  }

  async submit() {
    await this.submitButton.click();
    await this.page.waitForURL('/');
  }
}
