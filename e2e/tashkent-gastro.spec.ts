import { expect, test } from '@playwright/test';

test.describe('Tashkent Gastro — Сквозные E2E-тесты платформы', () => {
  test('1. Главный экран: 12 районов Ташкента, живая карта Leaflet, уникальность фото и смена темы', async ({
    page,
  }) => {
    await page.goto('/');

    await expect(page.locator('header')).toContainText('Tashkent Gastro');

    // Проверяем наличие таблеток районов Ташкента
    const districtsToCheck = [
      'Юнусабадский',
      'Мирабадский',
      'Мирзо-Улугбекский',
      'Яккасарайский',
      'Шайхантахурский',
      'Чиланзарский',
      'Алмазарский',
      'Учтепинский',
      'Яшнабадский',
      'Сергелийский',
      'Бектемирский',
      'Янгихаётский',
    ];
    for (const d of districtsToCheck) {
      await expect(page.getByTestId(`district-pill-${d}`)).toBeVisible();
    }

    // Проверяем рендер живой карты Ташкента
    const mapContainer = page.getByTestId('tashkent-map-container');
    await expect(mapContainer).toBeVisible();
    await expect(mapContainer.locator('.leaflet-pane').first()).toBeAttached();

    // Проверяем отсутствие дубликатов реальных фотографий на витрине
    const imgSrcs = await page
      .locator('article img')
      .evaluateAll((imgs) =>
        imgs
          .map((img) => img.getAttribute('src') || '')
          .filter(Boolean),
      );
    expect(imgSrcs.length).toBeGreaterThan(10);
    const uniqueSrcs = new Set(imgSrcs);
    expect(uniqueSrcs.size).toBe(imgSrcs.length);

    // Проверяем переключение светлой и вечерней тёмной темы
    await page.getByTestId('theme-toggle-btn').click();
    await expect(page.locator('html')).toHaveClass(/dark/);
    await page.getByTestId('theme-toggle-btn').click();
    await expect(page.locator('html')).not.toHaveClass(/dark/);
  });

  test('2. Поисковик по названиям и блюдам в меню + фильтрация по району', async ({
    page,
  }) => {
    await page.goto('/');

    // Фильтруем Юнусабадский район
    await page.getByTestId('district-pill-Юнусабадский').click();
    await expect(page.getByTestId('place-card-besh-qozon-yunusabad')).toBeVisible();

    // Сбрасываем фильтры
    await page.getByTestId('reset-filters-btn').click();

    // Ищем конкретное блюдо из меню ("круассан")
    await page.getByTestId('catalog-search-input').fill('круассан');
    await expect(page.getByTestId('place-card-bon-shevchenko')).toBeVisible();
  });

  test('3. Страница ресторана: фото-мозаика, меню, калькулятор счёта, бронь и отзыв', async ({
    page,
  }) => {
    await page.goto('/place/besh-qozon-yunusabad');

    await expect(page.getByTestId('place-detail-title')).toContainText('Besh Qozon');
    await expect(page.getByTestId('place-photo-mosaic')).toBeVisible();
    await expect(page.getByTestId('route-yandex-link')).toBeVisible();
    await expect(page.getByTestId('route-2gis-link')).toBeVisible();
    await expect(page.getByTestId('route-google-link')).toBeVisible();

    // Проверяем уникальность фото блюд внутри меню ресторана
    const menuImgs = await page
      .getByTestId('place-menu-section')
      .locator('img')
      .evaluateAll((imgs) =>
        imgs
          .map((i) => i.getAttribute('src') || '')
          .filter(Boolean),
      );
    expect(menuImgs.length).toBeGreaterThanOrEqual(5);
    expect(new Set(menuImgs).size).toBe(menuImgs.length);

    // Добавляем плов (62 000 сум) в калькулятор счёта (с 10% сервисом = 68 200 сум)
    await page.getByTestId('add-dish-btn-besh-qozon-yunusabad-d3').click();
    await expect(page.getByTestId('bill-grand-total')).toContainText('68 200 сум');
    await expect(page.getByTestId('bill-per-person')).toContainText('34 100 сум');

    // Проверяем бронирование столика
    await page.getByTestId('open-booking-modal-btn').click();
    await expect(page.getByTestId('booking-modal')).toBeVisible();
    await page.getByTestId('booking-name-input').fill('Жавдат');
    await page.getByTestId('booking-phone-input').fill('+998 90 123-45-67');
    await page.getByTestId('booking-submit-btn').click();
    await expect(page.getByTestId('booking-success-message')).toContainText(
      'Заявка на бронь принята',
    );
    await page.getByRole('button', { name: 'Готово' }).click();

    // Оставляем новый отзыв
    await page.getByTestId('review-author-input').fill('Тестовый Гость');
    await page
      .getByTestId('review-comment-input')
      .fill('Превосходный свадебный плов и очень быстрая подача!');
    await page.getByTestId('review-submit-btn').click();
    await expect(page.getByTestId('reviews-section')).toContainText(
      'Превосходный свадебный плов и очень быстрая подача!',
    );
  });

  test('4. Сохранение заведений в Избранное', async ({ page }) => {
    await page.goto('/');
    await page.getByTestId('fav-btn-afsona-taras-shevchenko').click();
    await page.getByTestId('header-favorites-link').click();

    await expect(page).toHaveURL('/favorites');
    await expect(
      page.getByTestId('place-card-afsona-taras-shevchenko'),
    ).toBeVisible();
  });

  test('5. Gemini 3.1 Flash Lite: умный ИИ-поиск, гастро-консьерж и ИИ-официант по меню', async ({
    page,
  }) => {
    await page.goto('/');

    // Умный ИИ-поиск в шапке
    await page.getByTestId('toggle-ai-search-mode').click();
    await page
      .getByTestId('ai-search-input')
      .fill('Плов в Юнусабаде с парковкой');
    await page.getByTestId('ai-search-submit').click();

    await expect(page.getByTestId('ai-search-banner')).toBeVisible();
    await expect(page.getByTestId('place-card-besh-qozon-yunusabad')).toBeVisible();

    // Боковая панель ИИ-консьержа
    await page.getByTestId('open-concierge-btn').click();
    const drawer = page.getByTestId('ai-concierge-drawer');
    await expect(drawer).toBeVisible();
    await page
      .getByTestId('concierge-chat-input')
      .fill('Посоветуй кофейню с террасой в Мирабаде');
    await page.getByTestId('concierge-send-btn').click();
    await expect(page.getByTestId('concierge-msg-assistant').last()).toContainText(
      'Bon!',
    );
    await drawer.getByLabel('Закрыть панель ИИ-консьержа').click();

    // Персональный ИИ-официант внутри ресторана
    await page.goto('/place/afsona-taras-shevchenko');
    await page.getByTestId('place-ai-preset-btn').click();
    await expect(page.getByTestId('place-ai-answer')).toContainText('Afsona');
  });
});
