import { AdvertisementCard } from './advertisementCard.js';
import { BasePage } from './basePage.js';

export class FavoritesPage extends BasePage {
  constructor(page) {
    super(page);
    this.content = page.locator('main');
    this.heading = this.content.locator('[data-marker="favorites-title"]');
    this.searchInput = this.content.locator('[data-marker="favorites-search"]');
    this.cards = this.content.locator('[data-marker="advertisement-card"]');
  }

  async open() {
    await super.open('/favorites');
  }

  async search(title) {
    await this.searchInput.fill(title);
  }

  async reload() {
    await this.page.reload({ waitUntil: 'domcontentloaded' });
  }

  card(id) {
    return new AdvertisementCard(this.page, this.cards, id);
  }
}
