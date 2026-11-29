
# Компонентна архітектура «TastyBytes Delivery»

Документ зібрано з матеріалів кількох лабораторних робіт. Кожен розділ нижче
описує окремий етап розвитку застосунку, тому назви маршрутів і компонентів
можуть відрізнятися між етапами.

## 1. Архітектурні шари та ієрархія

Застосунок поділяється на функціональні шари з чітким розмежуванням відповідальності:

```text
App
└── AppLayout (спільна оболонка, навігація, контексти)
    ├── SiteHeader -> MainNav
    ├── [маршрутизовані сторінки / pages]
    │   ├── MainPage (/)
    │   ├── MenuPage (/menu)
    │   │   ├── Section
    │   │   ├── DishFilters (useDishFilters)
    │   │   ├── MenuSummary
    │   │   └── MenuList -> DishCard -> AvailabilityBadge
    │   ├── DishDetailsPage (/menu/:dishId)
    │   ├── OrdersLayout (/order)
    │   │   ├── OrdersPage (/order)
    │   │   ├── OrderCreatePage (/order/new)
    │   │   └── OrderEditPage (/order/:orderId/edit)
    │   └── NotFoundPage (*)
    └── Footer
```

## 2. Керування станом та даними

| Джерело / механізм | Роль |
| --- | --- |
| `src/data/restaurantData.js`, `src/data/orders.js` | Початкові дані: меню (`MENU_ITEMS`), відгуки (`REVIEWS`) і замовлення. |
| Локальний стан (`useState`) | Зберігає стан інтерфейсу компонентів. Фільтрація та сортування в `useDishFilters` обчислюються без дублювання похідних списків у стані. |
| Context API | `DishSelectionContext` і `OrderContext` надають сторінкам доступ до вибраної страви та колекції замовлень. |
| Побічні ефекти (`useEffect`) | Оновлення `document.title` у `PageHeading`, керування навігацією під час прокручування та спостереження за категоріями в `MenuPage`. |
| Сервісний шар (`src/services/`) | `orderService` делегує операції до `mockOrderService` або `apiOrderService` залежно від налаштувань середовища. |

## 3. Карта маршрутів

| Шлях | Компонент | Параметри / джерело даних | Призначення |
| --- | --- | --- | --- |
| `/` | `MainPage` | `MENU_ITEMS`, `REVIEWS` | Головна сторінка ресторану. |
| `/menu` | `MenuPage` | `MENU_ITEMS`, `useDishFilters`, query-параметри | Каталог страв, напоїв і кальянів із фільтрами та навігацією за категоріями. |
| `/menu/:dishId` | `DishDetailsPage` | `:dishId` (`useParams`), `MENU_ITEMS` | Детальний перегляд страви та перехід до замовлення. |
| `/order` | `OrdersPage` | `OrderContext`, `MENU_ITEMS` | Перегляд, пошук, фільтрація та керування замовленнями в `OrdersLayout`. |
| `/order/new` | `OrderCreatePage` | `MENU_ITEMS`, `OrderContext` | Створення нового замовлення. |
| `/order/:orderId/edit` | `OrderEditPage` | `:orderId` (`useParams`), `OrderContext`, `MENU_ITEMS` | Редагування наявного замовлення. |
| `*` | `NotFoundPage` | — | Обробка невідомих маршрутів і відсутніх сутностей. |






## Архітектура компонентів проєкту (Lab 1.2)

### 1. Дерево ієрархії компонентів (Component Tree)

```text
AppLayout (layout)
├── SiteHeader (layout)
│   └── MainNav (navigation)
├── [маршрутизований вміст / pages]
│   ├── MenuPage (pages)
│   │   ├── Section (ui)
│   │   ├── MenuSummary (dishes)
│   │   └── MenuList (dishes)
│   │       ├── DishCard (dishes)
│   │       │   └── AvailabilityBadge (dishes)
│   │       └── EmptyState (ui)
│   │
│   └── OrderPage (pages)
│       └── Section (ui)
│           ├── DishCard (dishes)
│           │   └── AvailabilityBadge (dishes)
│           └── OrderFormPreview (orders)
│               ├── FormField (ui)
│               └── AppButton (ui)
│
└── Footer (layout)
```


### 2. Контракти компонентів (Props API)

| Компонент | Папка | Вхідні пропси (Props) | Опис та призначення |
| --- | --- | --- | --- |
| `Section` | `components/ui` | `id`, `title`, `children` | Універсальний блок секції із заголовком та вкладеним вмістом. |
| `FormField` | `components/ui` | `id`, `label`, `hint`, `children` | Обгортка для полів введення, що пов'язує мітку з полем і виводить підказку. |
| `AppButton` | `components/ui` | `type`, `variant`, `disabled`, `children` | Кастомна кнопка з підтримкою стильових варіантів. |
| `EmptyState` | `components/ui` | `title`, `children` | Відображає повідомлення про відсутні дані або порожній список. |
| `AvailabilityBadge` | `components/dishes` | `available` (`boolean`) | Відображає статус доступності страви. |
| `DishCard` | `components/dishes` | `dish` (`object`) | Картка страви з ціною, описом і бейджем доступності. |
| `MenuList` | `components` | `items` (`array`) | Відображає список страв або повідомлення про порожній список. |
| `MenuSummary` | `components/dishes` | `total` (`number`) | Показує загальну кількість страв у каталозі. |
| `OrderFormPreview` | `components/orders` | — | Форма підготовки замовлення з полями імені, телефону, адреси та кількості. |
| `AppLayout` | `components/layout` | `title`, `links`, `children` | Загальний каркас сайту: шапка, основний вміст і підвал. |


## Архітектура компонентів та навігації (Лабораторна робота 2.2)

### 1. Карта сторінок та дерево маршрутів (Routes Tree)

Всі маршрути додатку оголошені в `src/App.jsx` з використанням `react-router-dom`:

- `<AppLayout />` (спільна оболонка, що надає `DishSelectionProvider`)
  - `/` — `HomePage`: Головна сторінка.
  - `/menu` — `MenuListPage`: Каталог страв із синхронізацією фільтрів у URL (`useSearchParams`).
  - `/menu/:dishId` — `DishDetailsPage`: Параметризована сторінка деталей конкретної страви (`useParams`).
  - `/order` — `<OrdersLayout />` (вкладена оболонка з підменю розділу):
    - `/order` (index) — `OrdersPage`: Список наявних замовлень.
    - `/order/new` — `OrderCreatePage`: Форма підготовки нової чернетки замовлення.
    - `/order/:orderId/edit` — `OrderEditPage`: Редагування наявного замовлення.
  - `*` — `NotFoundPage`: Сторінка обробки невідомих адрес та відсутніх записів (404).

### 2. Специфікація засобів навігації та роботи з URL

| Інструмент | Компоненти / Файли | Призначення |
| :--- | :--- | :--- |
| `NavLink` | `MainNav.jsx`, `OrdersLayout.jsx` | Підсвітка активного розділу (`.active`) та атрибут доступності `aria-current="page"`. |
| `Link` | `SiteHeader.jsx`, `DishCard.jsx`, `NotFoundPage.jsx` | Клієнтські переходи без перезавантаження всієї HTML-сторінки. |
| `useParams` | `DishDetailsPage.jsx`, `OrderEditPage.jsx` | Зчитування змінних параметрів шляху (`:dishId`, `:orderId`). |
| `useSearchParams` | `useDishFilters.js`, `OrderCreatePage.jsx` | Синхронізація фільтрів каталогу (`?q=...&available=1`) та передача `?dishId=...` в URL. |
| `useNavigate` | `DishDetailsPage.jsx`, `OrderCreatePage.jsx` | Програмний перехід після дій користувача (замовлення, скасування). |

### 3. Збереження стану між переходами (Context API)

Для збереження обраної страви під час будь-яких переходів між сторінками, `<Outlet/>` всередині `AppLayout.jsx` обгорнуто в `DishSelectionProvider`. Це дозволяє уникнути скидання стану вибору страви при навігації між `/menu` та `/order`.


## Оновлена компонентна архітектура (Лабораторна робота 3.1)

### Карта маршрутів та параметрів URL

| Шлях (Path) | Компонент | Параметри URL / Джерело даних | Призначення |
| :--- | :--- | :--- | :--- |
| `/` | `HomePage` | — | Головна сторінка закладу. |
| `/menu` | `MenuPage` | `?q=`, `?category=`, `?sort=` (`useSearchParams`) | Каталог страв із пошуком, категоріями та сортуванням. |
| `/menu/:dishId` | `DishDetailsPage` | `:dishId` (`useParams`) | Деталі страви та перехід до замовлення. |
| `/orders` | `OrdersPage` | `?q=`, `?cutlery=`, `?sort=` (`useSearchParams`) | Список замовлень із можливістю фільтрації. |
| `/orders/new` | `OrderCreatePage` | `?dishId=` (`useSearchParams`) | Форма підготовки та створення замовлення. |
| `/orders/:orderId` | `OrderDetailsPage` | `:orderId` (`useParams`) | Перегляд замовлення та видалення з модальним вікном. |
| `/orders/:orderId/edit` | `OrderEditPage` | `:orderId` (`useParams`) | Форма оновлення даних замовлення. |
| `*` | `NotFoundPage` | — | Опрацювання невідомих маршрутів (404). |


## Рівень асинхронних даних (Лабораторна робота 3.2)

### 1. Сервісні модулі (`src/services/`)

- **Експорт:** `orderService` (динамічно вибирається в `src/services/index.js`).
- **Методи:**
  - `getAll()` → `Promise<Order[]>`
  - `getById(id)` → `Promise<Order>`
  - `create(data)` → `Promise<Order>`
  - `update(id, data)` → `Promise<Order>`
  - `delete(id)` → `Promise<{ success: boolean, id: string }>`

### 2. Стани UI
1. **Loading:** відображення `<Loader />` під час асинхронного очікування.
2. **Success:** рендеринг реальних даних.
3. **Error:** відображення `<ErrorMessage />` із кнопкою повторного запиту `onRetry`.
4. **Empty:** `<EmptyState />` при відсутності записів у системі.
5. **No Matches:** `<EmptyState />` з кнопкою скидання, якщо фільтри не знайшли результатів.

### 3. Захист від застарілих відповідей (Stale Responses)
Усередині `useEffect` використовується прапорець `let isCurrent = true`, щоб
ігнорувати застарілі відповіді під час повторного завантаження даних.
