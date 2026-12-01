# Компонентна архітектура TastyBytes 

## 1. Загальна структура

Застосунок побудований за компонентним принципом. Компоненти поділяються на сторінки, спільні оболонки, елементи навігації, предметні компоненти та універсальні елементи інтерфейсу.

OrderProvider розміщений на верхньому рівні застосунку. DishSelectionProvider розміщений усередині AppLayout.

## 2. Ієрархія компонентів

- OrderProvider
  - BrowserRouter
    - App
      - AppLayout
        - DishSelectionProvider
          - SiteHeader
            - MainNav
          - Outlet
            - MainPage
            - MenuPage
              - PageHeading
              - DishFilters
              - MenuSummary
              - MenuList
                - DishCard
                  - AvailabilityBadge
            - DishDetailsPage
            - OrdersLayout
              - Outlet
                - OrdersPage
                - OrderCreatePage
                  - OrderForm
                    - FormField
                    - AppButton
                - OrderEditPage
                  - OrderForm
                    - FormField
                    - AppButton
            - NotFoundPage
          - footer

Компоненти Loader, EmptyState та ErrorMessage використовуються для відображення відповідних станів інтерфейсу.

## 3. Контракти основних компонентів

| Компонент | Основні пропси | Призначення |
|---|---|---|
| AppLayout | — | Загальна оболонка застосунку |
| OrdersLayout | — | Навігація розділу замовлень |
| SiteHeader | links | Шапка сайту |
| MainNav | links | Основна навігація |
| MenuPage | dishes | Каталог позицій меню |
| DishDetailsPage | dishes | Детальна інформація про страву |
| MenuList | items, cart, onSelect, onUpdateQuantity, emptyTitle | Відображення списку карток |
| DishCard | dish, quantity, onSelect, onUpdateQuantity | Відображення та вибір страви |
| AvailabilityBadge | available | Статус доступності |
| MenuSummary | count | Кількість відображених позицій |
| OrderForm | dishName, initialValues, onSubmitSuccess, onCancel, onValuesChange, submitLabel | Керована форма замовлення |
| PageHeading | title, className, showHeading | Заголовок сторінки та вкладки браузера |
| EmptyState | title, children | Відображення відсутності даних |
| Loader | message | Індикатор завантаження |
| ErrorMessage | message, onRetry | Повідомлення про помилку |

## 4. Маршрутизація

Маршрути оголошені у файлі src/App.jsx.

| Шлях | Компонент |
|---|---|
| `/` | MainPage |
| `/menu` | MenuPage |
| `/menu/:dishId` | DishDetailsPage |
| `/order` | OrdersPage |
| `/order/new` | OrderCreatePage |
| `/order/:orderId/edit` | OrderEditPage |
| `*` | NotFoundPage |

Для навігації використовуються Link, NavLink та useNavigate. Динамічні параметри маршрутів отримуються через useParams.

Параметри пошуку, сортування та фільтрації меню синхронізуються з URL через useSearchParams.

## 5. Керування спільним станом

### DishSelectionContext

Контекст відповідає за вибір страв, зміну кількості порцій і збереження чернеток.

Основні змінні стану:

- newCart — кошик створення замовлення;
- editCart — кошик додаткових страв;
- editDraft — чернетка редагованого замовлення;
- newFormData — контактні дані нового замовлення.

Основні операції:

- toggleDish(id) — додавання або вилучення страви;
- updateQuantity(id, delta) — зміна кількості порцій;
- clearSelection() — очищення активного кошика;
- clearEditSelection() — очищення кошика редагування;
- isSelected(id) — перевірка наявності страви в кошику.

Параметр editOrderId використовується для визначення режиму редагування під час переходів до каталогу та деталей страви.

### OrderContext

Контекст забезпечує доступ до колекції замовлень, станів завантаження та помилки.

Основні операції:

- fetchOrders();
- addOrder(data);
- updateOrder(id, data);
- deleteOrder(id).

## 6. Модель даних замовлення

Замовлення містить унікальний ідентифікатор, контактні дані клієнта, масив items, загальну кількість порцій, підсумкову вартість, коментар, ознаку необхідності столових приборів та дату створення.

Кожний елемент масиву items містить:

- dishId — ідентифікатор страви;
- name — назву;
- price — вартість однієї порції;
- quantity — кількість порцій.

Загальна вартість розраховується як сума добутків ціни та кількості кожної позиції.

## 7. Сервісний шар

Єдиний контракт orderService дозволяє використовувати mockOrderService або apiOrderService без зміни компонентів інтерфейсу.

Сервіс підтримує асинхронні операції отримання, створення, оновлення та видалення замовлень.

Для захисту від застарілих відповідей під час завантаження використовується AbortController та перевірка актуальності запиту через activeRequestRef.

## 8. Стани користувацького інтерфейсу

- Loading — очікування відповіді сервісу.
- Success — успішне отримання та відображення даних.
- Empty — відсутність записів.
- Error — помилка виконання запиту з можливістю повторного завантаження.

## 9. Валідація та тестування

Функція validateOrderForm перевіряє обов'язкові поля, довжину імені, формат номера телефону, мінімальну довжину адреси та максимальну довжину коментаря.

Автоматизоване тестування охоплює валідацію, роботу форми, асинхронні стани та незалежність кошиків створення і редагування.