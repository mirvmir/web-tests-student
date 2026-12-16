import { test, expect } from '../../fixtures/advertisements.fixture.js';
import { CatalogPage } from '../../pages/catalogPage.js';
import { FavoritesPage } from '../../pages/favoritesPage.js';

test('в новом гостевом сеансе избранное пусто', async ({ page }) => {
  const favorites = new FavoritesPage(page);

  await favorites.open();

  await expect(page).toHaveURL('/favorites');
  await expect(favorites.heading).toHaveText('Избранное');
  await expect(favorites.heading).toBeVisible();
  await expect(favorites.content).toContainText('В избранном пока пусто', { useInnerText: true });
  await expect(favorites.cards).toHaveCount(0);
});

test('сердечко в каталоге добавляет нужное объявление в избранное', async ({ page, advertisements }) => {
  const catalog = new CatalogPage(page);
  const favorites = new FavoritesPage(page);
  const advertisement = await advertisements.create();
  const catalogCard = catalog.card(advertisement.id);
  const favoriteCard = favorites.card(advertisement.id);
  await catalog.open();
  await catalog.search(advertisement.title);

  await catalogCard.toggleFavorite();

  await expect(catalogCard.heart).toHaveAttribute('aria-pressed', 'true');
  await favorites.open();
  await expect(favoriteCard.root).toBeVisible();
  await expect(favoriteCard.title).toHaveText(advertisement.title);
});

test('после обновления страницы карточка и выбранное сердечко остаются в избранном', async ({ page, advertisements }) => {
  const catalog = new CatalogPage(page);
  const favorites = new FavoritesPage(page);
  const advertisement = await advertisements.create();
  const favoriteCard = favorites.card(advertisement.id);
  await catalog.open();
  await catalog.search(advertisement.title);
  await catalog.card(advertisement.id).toggleFavorite();
  await favorites.open();
  await favoriteCard.root.waitFor();

  await favorites.reload();

  await expect(favoriteCard.root).toBeVisible();
  await expect(favoriteCard.title).toHaveText(advertisement.title);
  await expect(favoriteCard.heart).toHaveAttribute('aria-pressed', 'true');
});

test('сердечко в избранном удаляет карточку и снимает отметку в каталоге', async ({ page, advertisements }) => {
  const catalog = new CatalogPage(page);
  const favorites = new FavoritesPage(page);
  const advertisement = await advertisements.create();
  const catalogCard = catalog.card(advertisement.id);

  await test.step('Найти объявление по точному названию в каталоге', async () => {
    await catalog.open();
    await catalog.search(advertisement.title);
    await expect(catalogCard.title).toHaveText(advertisement.title);
  });

  await test.step('Добавить объявление в избранное из каталога', async () => {
    await catalogCard.toggleFavorite();
    await expect(catalogCard.heart, 'Сердечко в каталоге после добавления').toHaveAttribute('aria-pressed', 'true');
  });

  await test.step('Удалить объявление из избранного и проверить, что список пуст', async () => {
    await favorites.open();
    await favorites.card(advertisement.id).toggleFavorite();

    await expect(favorites.content).toContainText('В избранном пока пусто', { useInnerText: true });
    await expect(favorites.cards).toHaveCount(0);
  });

  await test.step('Снова найти объявление в каталоге и проверить, что сердечко снято', async () => {
    await catalog.open();
    await catalog.search(advertisement.title);
    await expect(catalogCard.heart, 'Сердечко в каталоге после удаления из избранного').toHaveAttribute('aria-pressed', 'false');
  });
});

test('поиск без совпадений показывает пустое избранное и возвращает карточки при очистке', async ({ page, advertisements }) => {
  const catalog = new CatalogPage(page);
  const favorites = new FavoritesPage(page);
  const first = await advertisements.create();
  const second = await advertisements.create();
  await catalog.open();
  for (const advertisement of [first, second]) {
    await catalog.search(advertisement.title);
    await catalog.card(advertisement.id).toggleFavorite();
  }
  await favorites.open();
  await favorites.card(first.id).root.waitFor();
  await favorites.card(second.id).root.waitFor();

  await favorites.search('несуществующее');

  await expect(favorites.content).toContainText('В избранном пока пусто', { useInnerText: true });
  await expect(favorites.cards).toHaveCount(0);

  await favorites.search('');

  for (const advertisement of [first, second]) {
    const card = favorites.card(advertisement.id);
    await expect(card.root).toBeVisible();
    await expect(card.title).toHaveText(advertisement.title);
    await expect(card.heart).toHaveAttribute('aria-pressed', 'true');
  }
});
