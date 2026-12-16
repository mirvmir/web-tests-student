import { BasePage } from './basePage.js';

export class ProfilePage extends BasePage {
  constructor(page) {
    super(page);
    this.email = page.getByText('Email:', { exact: true }).locator('..').locator('span').last();
    this.advertisementsLink = page.locator('[data-marker="my-ads-link"]');
    this.advertisements = page.locator('[data-marker="my-ads-page"]');
    this.sortButton = this.advertisements.locator('[data-marker="sort-button"]');
  }

  async openAdvertisements() {
    await this.email.waitFor();
    await this.advertisementsLink.click();
  }

  advertisement(title) {
    return this.advertisements.getByText(title, { exact: true });
  }
}
