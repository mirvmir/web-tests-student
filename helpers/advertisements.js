import { createReadStream } from 'node:fs';

export const advertisementPath = '/api/v1/advertisement';

export async function createAdvertisement(request, token, { title, description, price, quantity, photoPath }) {
  const response = await request.post(advertisementPath, {
    headers: { Authorization: `Bearer ${token}` },
    multipart: { title, description, price, quantity, photos: createReadStream(photoPath) },
  });

  if (!response.ok()) {
    throw new Error(`Не удалось создать объявление «${title}»: HTTP ${response.status()}`);
  }

  return response.json();
}

export async function deleteOwnedAdvertisement(request, { user, token }, id) {
  const options = { params: { id }, headers: { Authorization: `Bearer ${token}` } };
  const response = await request.get(advertisementPath, options);

  if (response.status() === 404) return;
  if (!response.ok()) {
    throw new Error(`Не удалось проверить владельца объявления ${id}: HTTP ${response.status()}`);
  }

  const advertisement = await response.json();
  if (!user.id || advertisement.id !== id || advertisement.user_id !== user.id) {
    throw new Error(`Объявление ${id} не совпало по ID или владельцу с данными теста`);
  }

  const deleted = await request.delete(advertisementPath, options);
  if (!deleted.ok() && deleted.status() !== 404) {
    throw new Error(`Не удалось удалить объявление ${id}: HTTP ${deleted.status()}`);
  }
}
