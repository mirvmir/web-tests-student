import { randomUUID } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { baseURL } from '../configs/environment.js';
import { advertisementPath, createAdvertisement, deleteOwnedAdvertisement } from '../helpers/advertisements.js';
import { test as base, expect } from './auth.fixture.js';

const origin = new URL(baseURL).origin;
const photoPath = fileURLToPath(new URL('../assets/test-photo.png', import.meta.url));

export function advertisementData(overrides = {}) {
  return {
    title: `Тест ${randomUUID()}`,
    description: 'Описание для теста избранного',
    price: 100,
    quantity: 2,
    photoPath,
    ...overrides,
  };
}

function isCreationRequest(request) {
  const url = new URL(request.url());
  return request.method() === 'POST' && url.origin === origin && url.pathname === advertisementPath;
}

export const test = base.extend({
  advertisements: async ({ page, request, sellerAuth }, use) => {
    const ids = new Set();
    const publications = new Map();

    function remember({ id }) {
      if (typeof id !== 'string' || !id) throw new Error('В ответе создания нет ID объявления');
      ids.add(id);
      return id;
    }

    async function readPublication(browserRequest) {
      const response = await browserRequest.response();
      if (!response?.ok()) return { status: response?.status() ?? browserRequest.failure()?.errorText };
      return { id: remember(await response.json()) };
    }

    function trackPublication(browserRequest) {
      if (isCreationRequest(browserRequest)) {
        publications.set(browserRequest, readPublication(browserRequest).catch(error => ({ error })));
      }
    }

    try {
      await use({
        async create() {
          const advertisement = await createAdvertisement(request, sellerAuth.token, advertisementData());
          remember(advertisement);
          return advertisement;
        },
        observePublications() {
          page.on('request', trackPublication);
          return () => page.off('request', trackPublication);
        },
        async waitForPublication() {
          const browserRequest = await page.waitForRequest(isCreationRequest);
          const { id, status, error } = await publications.get(browserRequest);
          if (error) throw error;
          if (!id) throw new Error(`Не удалось опубликовать объявление: ${status ?? 'нет ответа'}`);
          return id;
        },
        get creationRequestCount() {
          return publications.size;
        },
      });
    } finally {
      const results = await Promise.all(publications.values());
      const cleanup = await Promise.allSettled(Array.from(ids, id => deleteOwnedAdvertisement(request, sellerAuth, id)));
      const errors = results.filter(result => result.error).map(result => result.error);
      errors.push(...cleanup.filter(result => result.status === 'rejected').map(result => result.reason));
      if (errors.length) throw new AggregateError(errors, 'Не удалось очистить объявления теста');
    }
  },
  authedPage: async ({ authedPage, advertisements }, use) => {
    const stopObserving = advertisements.observePublications();
    try {
      await use(authedPage);
    } finally {
      stopObserving();
    }
  },
});

export { expect };
