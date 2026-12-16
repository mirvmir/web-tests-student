import { advertisementData, test, expect } from '../../fixtures/advertisements.fixture.js';
import { loadCredentials } from '../../configs/environment.js';
import { AdvertisementPage } from '../../pages/advertisementPage.js';
import { CatalogPage } from '../../pages/catalogPage.js';
import { CreateAdvertisementPage } from '../../pages/createAdvertisementPage.js';
import { LoginPage } from '../../pages/loginPage.js';
import { MainPage } from '../../pages/mainPage.js';
import { ProfilePage } from '../../pages/profilePage.js';

test('опубликованное объявление видно в профиле, каталоге и карточке', async ({ authedPage, advertisements }) => {
  const form = new CreateAdvertisementPage(authedPage);
  const main = new MainPage(authedPage);
  const profile = new ProfilePage(authedPage);
  const catalog = new CatalogPage(authedPage);
  const detail = new AdvertisementPage(authedPage);
  const advertisement = advertisementData();
  await form.open();
  await form.fill(advertisement);

  const [id] = await Promise.all([advertisements.waitForPublication(), form.submit()]);
  await form.form.waitFor({ state: 'hidden' });

  await main.openProfile();
  await expect(profile.email).toHaveText(loadCredentials().email);
  await profile.openAdvertisements();
  await expect(profile.advertisement(advertisement.title)).toBeVisible();
  await profile.sortButton.click({ trial: true });

  await catalog.open();
  await catalog.search(advertisement.title);
  const card = catalog.card(id);
  await expect(card.title).toHaveText(advertisement.title);
  await card.open();

  await expect(detail.title).toHaveText(advertisement.title);
  await expect(detail.description).toHaveText(advertisement.description);
  await expect(detail.price).toHaveText(`${advertisement.price.toLocaleString('ru-RU')} ₽`);
  await expect(detail.quantity).toHaveText(`В наличии ${advertisement.quantity} шт.`);
  const photo = detail.photo(advertisement.title);
  await expect(photo).toBeVisible();
  await expect.poll(
    () => photo.evaluate(image => image.complete && image.naturalWidth > 0),
    { message: 'Фотография объявления должна загрузиться' },
  ).toBe(true);
});

test('пустая форма объявления показывает ошибки названия, описания и фото', async ({ authedPage }) => {
  const form = new CreateAdvertisementPage(authedPage);
  await form.open();

  await form.submit();

  await expect(form.form).toBeVisible();
  await expect(form.form).toContainText('Введите название объявления', { useInnerText: true });
  await expect(form.form).toContainText('Добавьте описание', { useInnerText: true });
  await expect(form.form).toContainText('Загрузите хотя бы одну фотографию', { useInnerText: true });
});

test('цена выше максимума оставляет данные в форме и блокирует публикацию', async ({ authedPage, advertisements }) => {
  const form = new CreateAdvertisementPage(authedPage);
  const advertisement = advertisementData({ price: 1_000_001 });
  await form.open();
  await form.fill(advertisement);

  await form.submit();

  await expect(form.form).toBeVisible();
  await expect(form.form).toContainText('Цена не должна превышать 1 000 000 ₽', { useInnerText: true });
  await expect(form.title).toHaveValue(advertisement.title);
  await expect(form.description).toHaveValue(advertisement.description);
  await expect(form.price).toHaveValue(String(advertisement.price));
  await expect(form.quantity).toHaveValue(String(advertisement.quantity));
  await expect(form.photoPreview).toBeVisible();
  expect(advertisements.creationRequestCount, 'Запросы на публикацию после ошибки цены').toBe(0);
});

test('количество выше максимума оставляет данные в форме и блокирует публикацию', async ({ authedPage, advertisements }) => {
  const form = new CreateAdvertisementPage(authedPage);
  const advertisement = advertisementData({ quantity: 101 });
  await form.open();
  await form.fill(advertisement);

  await form.submit();

  await expect(form.form).toBeVisible();
  await expect(form.form).toContainText('Количество не должно превышать 100', { useInnerText: true });
  await expect(form.title).toHaveValue(advertisement.title);
  await expect(form.description).toHaveValue(advertisement.description);
  await expect(form.price).toHaveValue(String(advertisement.price));
  await expect(form.quantity).toHaveValue(String(advertisement.quantity));
  await expect(form.photoPreview).toBeVisible();
  expect(advertisements.creationRequestCount, 'Запросы на публикацию после ошибки количества').toBe(0);
});

test('гостя со страницы создания объявления переводит на вход', async ({ page }) => {
  const form = new CreateAdvertisementPage(page);
  const login = new LoginPage(page);

  await form.open();

  await expect(page).toHaveURL(/\/auth\/login(?:[?#].*)?$/);
  await expect(login.heading).toHaveText('Вход в аккаунт');
  await expect(login.heading).toBeVisible();
});
