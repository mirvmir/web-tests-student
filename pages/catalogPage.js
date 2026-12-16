import { AdvertisementCard } from './advertisementCard.js';
import { BasePage } from './basePage.js';

export class CatalogPage extends BasePage {
  constructor(page) {
    super(page);
    this.searchInput = page.locator('[data-marker="search-input"]');
    this.cards = page.locator('[data-marker="advertisement-card"]');
  }

  async search(title) {
    await this.page.waitForLoadState('load');
    await Promise.all([
      this.page.waitForResponse(response => {
        const url = new URL(response.url());
        return url.pathname === '/api/v1/advertisements' && url.searchParams.get('search') === title;
      }),
      this.searchInput.fill(title),
    ]);
  }

  card(id) {
    return new AdvertisementCard(this.page, this.cards, id);
  }
}
