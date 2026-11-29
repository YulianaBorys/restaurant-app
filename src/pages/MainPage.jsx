import { Link } from 'react-router-dom';
import PageHeading from '../components/ui/PageHeading';
import { MENU_ITEMS, REVIEWS } from '../data/restaurantData';

export default function HomePage() {
  const dishOfTheDay = MENU_ITEMS.find((item) => item.id === 20) || MENU_ITEMS[0];

  const promotions = [
    {
      id: 1,
      badge: 'Щодня з 12:00 до 15:00',
      title: 'Бізнес-ланч зі знижкою 20%',
      description: 'Замовляйте першу страву та основну страву разом і отримуйте знижку 20% на весь чек.',
    },
    {
      id: 2,
      badge: 'Для компанії',
      title: 'Третя піца у подарунок',
      description: 'При замовленні двох будь-яких піц з меню — піца «Маргарита» безкоштовно.',
    },
    {
      id: 3,
      badge: 'Доставка',
      title: 'Безкоштовна доставка від 600 грн',
      description: 'Привеземо гарячі страви по місту за 45 хвилин у термосумках.',
    },
  ];

  return (
    <div className="home-page">
      <section className="hero-section">
        <PageHeading showHeading={false} title="Головна" />
        <h1>Ласкаво просимо до ресторану TastyBytes!</h1>
        <p className="hero-subtitle">
          Авторська кухня, свіжі інгредієнти, димні кальяни та швидка доставка улюблених страв прямо до ваших дверей.
        </p>
        <div className="hero-actions">
          <Link to="/menu" className="app-button app-button-primary">
            Переглянути меню
          </Link>
          <Link to="/order" className="app-button app-button-secondary">
            Мої замовлення
          </Link>
        </div>
      </section>

      <section className="home-section dish-of-day-section">
        <h2>Страва дня</h2>
        {dishOfTheDay && (
          <div className="dish-of-day-card">
            <img
              src={dishOfTheDay.image}
              alt={dishOfTheDay.name}
              className="dish-of-day-image"
            />
            <div className="dish-of-day-info">
              <span className="promo-badge">Вибір шеф-кухаря</span>
              <h3>{dishOfTheDay.name}</h3>
              <p>{dishOfTheDay.description}</p>
              <p className="dish-of-day-price">
                Спеціальна ціна: <strong>{dishOfTheDay.price} грн</strong>
              </p>
              <Link
                to={`/menu/${dishOfTheDay.id}`}
                className="app-button app-button-primary"
              >
                Детальніше про страву
              </Link>
            </div>
          </div>
        )}
      </section>

      <section className="home-section">
        <h2>Акції та спеціальні пропозиції</h2>
        <div className="home-grid">
          {promotions.map((promo) => (
            <div key={promo.id} className="home-card">
              <span className="promo-badge">{promo.badge}</span>
              <h3>{promo.title}</h3>
              <p>{promo.description}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="home-section">
        <h2>Чому обирають нас</h2>
        <div className="home-grid">
          <div className="home-card">
            <h3>Свіжі продукти</h3>
            <p>Готуємо кожну страву виключно з-під ножа після отримання вашого замовлення.</p>
          </div>
          <div className="home-card">
            <h3>Турбота про кожного гостя</h3>
            <p>У картці кожної страви детально вказані всі можливі алергени.</p>
          </div>
          <div className="home-card">
            <h3>Швидка доставка</h3>
            <p>Середній час доставки по місту — 40–50 хвилин у герметичному термопакуванні.</p>
          </div>
        </div>
      </section>

       <section className="home-section">
        <h2>Відгуки наших клієнтів</h2>
        <div className="home-grid">
          {REVIEWS.map((review) => (
            <div key={review.id} className="home-card review-card">
              <div className="review-header">
                <strong>{review.userName}</strong>
                <span>{'★'.repeat(review.rating)}{'☆'.repeat(5 - review.rating)}</span>
              </div>
              <p>«{review.comment}»</p>
            </div>
          ))}
        </div>
      </section>

      <section className="home-section contacts-section">
        <h2>Адреса та контакти</h2>
        <div className="contacts-grid">
          <div className="home-card">
            <h3>Де ми знаходимось</h3>
            <p>м. Київ, вул. Хрещатик, 24</p>
            <p>2 хвилини від станції метро «Хрещатик»</p>
          </div>
          <div className="home-card">
            <h3>Графік роботи</h3>
            <p>Пн – Чт: 10:00 – 22:00</p>
            <p>Пт – Нд: 10:00 – 23:30</p>
          </div>
          <div className="home-card">
            <h3>Зв'язатися з нами</h3>
            <p>Телефон: +38 (067) 123-45-67</p>
            <p>Email: info@tastybytes.ua</p>
            <p>Instagram: @tastybytes.kyiv</p>
          </div>
        </div>
      </section>
    </div>
  );
}