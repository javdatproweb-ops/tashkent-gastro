# Technical Specification (SPEC) — **Tashkent Gastro**

## 1. Технологический стек
- **Сборщик и платформа:** Vite 8 + React 19 + TypeScript 5.8 (`strict: true`)
- **Маршрутизация:** `react-router-dom` v7 (`/` — каталог + интерактивная карта Split-View, `/place/:slug` — детальная страница заведения, `/favorites` — сохранённые места)
- **Стилизация и темы:** Tailwind CSS v4 (`@tailwindcss/vite`) + CSS-переменные дизайн-токенов (светлая тема по умолчанию + вечерняя тёмная тема с хранением в `localStorage`)
- **Интерактивная карта:** `Leaflet` 1.9 (`leaflet` + кастомный типизированный движок маркеров-капсул, кластеризации по районам и переключения тайлов CartoDB Voyager / Dark Matter без внешних платных ключей)
- **Анимации:** `framer-motion` (анимации панели ИИ-консьержа, переключения вкладок категорий меню, калькулятора счёта и модальных окон)
- **Иконки:** `lucide-react`
- **ИИ-движок:** **Google Gemini API** — модель `gemini-3.1-flash-lite` (`@google/genai` / официальный REST `v1beta/models/gemini-3.1-flash-lite:generateContent`), работающий через бессерверную функцию Netlify (`netlify/functions/gemini.ts`) и dev-middleware в `vite.config.ts` по единому маршруту `/api/gemini`.
- **Внешние гео-данные (живое пополнение всех заведений Ташкента):** OpenStreetMap **Overpass API** (`https://overpass-api.de/api/interpreter`) с автоматическим определением района Ташкента по координатам.
- **Тестирование и контроль качества:** `ESLint 9`, `TypeScript tsc -b`, `Playwright` (`@playwright/test`) для сквозных E2E-тестов.
- **Хостинг и CI/CD:** GitHub (`gh` CLI) + Netlify (`netlify-cli`, конфигурация `netlify.toml` со сборкой `dist` и функциями `netlify/functions`).

---

## 2. Архитектура и структура директорий
```text
tashkent-gastro/
├── PRD.md                           # Продуктовые требования
├── SPEC.md                          # Техническая спецификация
├── DESIGN.md                        # Дизайн-система по 10 вопросам UI/UX
├── TASKS.md                         # Пошаговый план задач (Шаг 1, 1.1, 1.2...)
├── netlify.toml                     # Конфигурация деплоя и редиректов Netlify (/api/gemini)
├── netlify/
│   └── functions/
│       └── gemini.ts                # Serverless-функция для вызовов gemini-3.1-flash-lite
├── scripts/
│   └── verify-unique-photos.mjs     # Скрипт проверки 100% уникальности и доступности фото
├── src/
│   ├── types/
│   │   └── gastro.ts                # Строгие TypeScript-интерфейсы заведений, блюд, фильтров и ИИ
│   ├── data/
│   │   ├── districts.ts             # 12 районов Ташкента и станции метро с координатами
│   │   ├── photoRegistry.ts         # Реестр проверенных реальных фото с защитой от дубликатов
│   │   └── curatedPlaces.ts         # Курируемая база реальных ресторанов и кафе Ташкента + меню
│   ├── services/
│   │   ├── overpassService.ts       # Живая подгрузка всех кафе/ресторанов Ташкента из OSM
│   │   ├── geminiService.ts         # Клиент к /api/gemini (gemini-3.1-flash-lite) + fallback
│   │   └── storageService.ts        # Избранное, пользовательские отзывы, заявки на бронь, тема
│   ├── utils/
│   │   ├── format.ts                # Форматирование цен в UZS (tabular-nums), времени UTC+5
│   │   └── filterPlaces.ts          # Многокритериальная фильтрация и полнотекстовый поиск
│   ├── components/
│   │   ├── layout/
│   │   │   ├── Header.tsx           # Шапка: логотип, поиск с режимом ИИ, избранное, тема, ключ API
│   │   │   └── ApiKeyModal.tsx      # Модальное окно настройки и проверки ключа Gemini API
│   │   ├── catalog/
│   │   │   ├── FilterBar.tsx        # Фильтры: 12 районов, метро, кухни, чек, удобства, Открыто
│   │   │   └── PlaceCard.tsx        # Карточка с мини-каруселью уникальных фото и статусом
│   │   ├── map/
│   │   │   └── TashkentMap.tsx      # Живая карта Ташкента с пинами-капсулами и кластеризацией
│   │   ├── place/
│   │   │   ├── PhotoMosaic.tsx      # Мозаика интерьеров и лайтбокс реальных фотографий
│   │   │   ├── MenuSection.tsx      # Меню по липким вкладкам + карточки блюд в сумах
│   │   │   ├── BillCalculator.tsx   # Калькулятор счёта на компанию с % обслуживания
│   │   │   ├── BookingModal.tsx     # Форма бронирования столика
│   │   │   └── ReviewsSection.tsx   # Оценки и добавление отзыва
│   │   └── ai/
│   │       ├── AiConciergeDrawer.tsx # Выезжающая панель ИИ-консьержа Gemini 3.1 Flash Lite
│   │       └── PlaceAiAssistant.tsx  # Персональный ИИ-помощник по меню внутри ресторана
│   ├── pages/
│   │   ├── HomePage.tsx             # Главный экран Split-View (Каталог + Карта Ташкента)
│   │   ├── PlaceDetailPage.tsx      # Страница /place/:slug
│   │   └── FavoritesPage.tsx        # Избранные заведения с картой
│   ├── App.tsx
│   ├── main.tsx
│   └── index.css                    # Токены цветов, шрифты, стили пинов карты
└── e2e/
    └── tashkent-gastro.spec.ts      # Полный набор E2E-тестов Playwright
```

---

## 3. Модель данных и контроль уникальности фотографий

### 3.1. Сущность `Place` (Кафе / Ресторан)
- `id`: `string` (уникальный идентификатор)
- `slug`: `string` (ЧПУ для маршрута `/place/:slug`, например `besh-qozon-yunusabad`)
- `name`: `string`
- `category`: `'Ресторан' | 'Кафе' | 'Кофейня' | 'Центр плова' | 'Чайхана' | 'Пекарня' | 'Фастфуд'`
- `cuisines`: `CuisineType[]`
- `district`: `TashkentDistrict` (один из 12 районов Ташкента)
- `metro`: `string | null` (ближайшая станция метро)
- `address`: `string`
- `coordinates`: `{ lat: number; lng: number }`
- `description`: `string`
- `averageCheckUzs`: `number` (средний чек в сумах, например `120000`)
- `serviceFeePercent`: `number` (процент за обслуживание, обычно `0`, `10` или `12`–`15`)
- `rating`: `number` (`4.1`–`4.9`)
- `reviewCount`: `number`
- `workingHours`: `{ open: string; close: string; is24h?: boolean }`
- `phone`: `string`
- `instagram` / `website`: `string | undefined`
- `features`: `PlaceFeature[]` (`'terrace' | 'halal' | '24_7' | 'kids_zone' | 'vip_cabins' | 'parking' | 'wifi' | 'live_music'`)
- `photos`: `UniquePhoto[]` — массив проверенных реальных фото заведения (без дубликатов во всей системе).
- `menu`: `MenuItem[]` — полное меню по категориям.
- `source`: `'curated' | 'osm'`

### 3.2. Сущность `MenuItem` (Блюдо в меню)
- `id`: `string`
- `category`: `'Закуски и салаты' | 'Супы' | 'Горячее, Плов и Шашлык' | 'Десерты и выпечка' | 'Чай и напитки'`
- `name`: `string`
- `description`: `string`
- `weight`: `string` (например, `350 г`, `1 порция / 420 г`, `500 мл`)
- `priceUzs`: `number`
- `photoUrl`?: `string` (строго уникальный URL реального фото блюда, зарегистрированный в `UniquePhotoRegistry`)
- `tags`: `('Хит' | 'Халяль' | 'Острое' | 'Вегетарианское' | 'На компанию')[]`

### 3.3. Механизм `UniquePhotoRegistry`
При инициализации данных и на этапе сборки/тестов модуль `photoRegistry.ts` регистрирует каждый URL фотографии в глобальном `Set<string>` (нормализуя URL без query-параметров). Попытка переиспользовать один и тот же снимок в двух ресторанах или в двух блюдах немедленно выбрасывает ошибку на этапе верификации (`scripts/verify-unique-photos.mjs` и в E2E-тесте Playwright).

---

## 4. Спецификация API нейросети Gemini 3.1 Flash Lite

### 4.1. Серверный маршрут `POST /api/gemini`
Реализован одновременно в `netlify/functions/gemini.ts` (для продакшна на Netlify) и в серверном плагине `vite.config.ts` (для локальной разработки и Playwright).

- **Целевая модель:** `gemini-3.1-flash-lite` (с автоматическим резервным повтором на `gemini-3.1-flash-lite-preview` при необходимости региональной маршрутизации API).
- **Источник API-ключа:**
  1. Серверная переменная окружения `GEMINI_API_KEY` (в `.env` или в настройках сайта Netlify);
  2. Пользовательский заголовок `x-gemini-api-key` (если пользователь ввёл ключ через модальное окно «Настроить ключ Gemini» в интерфейсе сайта).
- **Входные данные (`Request Body`):**
  ```json
  {
    "mode": "search" | "concierge" | "place_menu",
    "query": "Где поесть плов на компанию в Юнусабаде до 150 000 сум с парковкой?",
    "placeContext": { "...опционально данные текущего ресторана и его меню..." },
    "catalogSummary": [ "...сжатый индекс заведений Ташкента для точного матчинга ID..." ]
  }
  ```
- **Выходные данные (`Response JSON`):**
  ```json
  {
    "reply": "Понятный дружелюбный ответ на русском языке с расчётом цен в сумах...",
    "recommendedPlaceIds": ["besh-qozon-yunusabad", "..."],
    "suggestedFilters": {
      "district": "Юнусабадский",
      "maxCheckUzs": 150000,
      "features": ["parking"]
    },
    "suggestedDishIds": ["dish-1", "dish-2"],
    "modelUsed": "gemini-3.1-flash-lite"
  }
  ```
- **Отказоустойчивость:** если ключ API ещё не задан или исчерпан лимит, эндпоинт возвращает структурированный ответ умного локального семантического анализатора по базе Ташкента с явной пометкой режима, чтобы интерфейс и поиск никогда не ломались.

---

## 5. Пошаговые инструкции по настройке внешних сервисов

### 5.1. Как получить бесплатный API-ключ для Gemini 3.1 Flash Lite в Google AI Studio
1. Откройте браузер и перейдите на официальный сайт **Google AI Studio**: [https://aistudio.google.com/](https://aistudio.google.com/).
2. В правом верхнем углу нажмите кнопку **«Sign in»** (Войти) и авторизуйтесь через свой Google-аккаунт.
3. Если вы заходите впервые, поставьте галочку согласия с условиями использования и нажмите кнопку **«Continue»**.
4. В левом боковом меню (в самом верху) нажмите на синюю кнопку **«Get API key»** (иконка ключика).
5. На открывшейся странице нажмите кнопку **«Create API key»** (Создать API-ключ).
6. Во всплывающем окне выберите **«Create API key in new project»** (Создать ключ в новом проекте) и подождите 3–5 секунд.
7. На экране появится длинная строка, начинающаяся с символов `AIzaSy...` — нажмите кнопку **«Copy»** (Скопировать) справа от неё.
8. **Как подключить ключ в проект:**
   - **Способ А (прямо на сайте):** откройте сайт `Tashkent Gastro`, нажмите в верхней шапке кнопку **«Gemini 3.1 API»**, вставьте скопированный ключ `AIzaSy...` в поле ввода и нажмите **«Сохранить и проверить»**.
   - **Способ Б (локально через `.env`):** создайте в папке `d:\Жавдат\tashkent-gastro` файл `.env` и добавьте строку:
     ```env
     GEMINI_API_KEY=ваш_скопированный_ключ_AIzaSy...
     ```

### 5.2. Как авторизоваться и настроить деплой в Netlify CLI
1. Откройте терминал в папке проекта `d:\Жавдат\tashkent-gastro`.
2. Выполните команду входа:
   ```powershell
   npx.cmd netlify-cli login
   ```
3. Автоматически откроется вкладка браузера со страницей Netlify (если у вас ещё нет аккаунта, нажмите **«Sign up»** → **«Continue with GitHub»** и подтвердите вход через ваш GitHub `javdatproweb-ops`).
4. На экране запроса прав от Netlify CLI нажмите бирюзовую кнопку **«Authorize»** (Разрешить доступ).
5. После надписи *«You are now logged into your Netlify account»* вернитесь в терминал.
6. Чтобы прописать ключ Gemini на самом сервере Netlify:
   - Зайдите в панель [https://app.netlify.com/](https://app.netlify.com/), выберите созданный сайт `tashkent-gastro`.
   - В левом меню нажмите **«Site configuration»** → **«Environment variables»**.
   - Нажмите кнопку **«Add a variable»** → **«Add a single variable»**.
   - В поле **Key** введите `GEMINI_API_KEY`, в поле **Value** вставьте ваш ключ `AIzaSy...` и нажмите **«Create variable»**.
   - Перезапустите публикацию кнопкой **«Deploys»** → **«Trigger deploy»** → **«Deploy site»** (или командой `npx.cmd netlify-cli deploy --prod`).
