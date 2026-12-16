export class AdvertisementCard {
  constructor(page, cards, id) {
    const link = `a[href="/advertisements/${id}"]`;
    this.root = cards.filter({ has: page.locator(link) });
    this.title = this.root.getByRole('heading');
    this.heart = this.root.locator('button[data-marker="favorite-button"]');
    this.link = this.root.locator(link);
  }

  async open() {
    await this.link.click();
  }

  async toggleFavorite() {
    await this.heart.click();
  }
}
