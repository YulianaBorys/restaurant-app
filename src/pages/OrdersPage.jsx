import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useOrders } from '../context/orderContext.js';
import PageHeading from '../components/ui/PageHeading.jsx';
import AppButton from '../components/ui/AppButton.jsx';
import Loader from '../components/ui/Loader.jsx';
import ErrorMessage from '../components/ui/ErrorMessage.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';

export default function OrdersPage({ dishes = [] }) {
  const { orders, isLoading, error, fetchOrders, deleteOrder } = useOrders();
  const location = useLocation();
  const flashMessage = location.state?.flashMessage;
  const [isDeleting, setIsDeleting] = useState(null);

  function getOrderDishes(order) {
    if (Array.isArray(order.items) && order.items.length > 0) {
      return order.items;
    }
    const singleDish = dishes.find((d) => String(d.id) === String(order.dishId));
    return singleDish
      ? [{ dishId: singleDish.id, name: singleDish.name, price: singleDish.price, quantity: order.quantity || 1 }]
      : [];
  }

  const handleDelete = async (id) => {
    if (window.confirm(`Ви дійсно бажаєте видалити замовлення #${id}?`)) {
      setIsDeleting(id);
      try {
        await deleteOrder(id);
      } catch (err) {
        alert(`Помилка видалення: ${err.message}`);
      } finally {
        setIsDeleting(null);
      }
    }
  };

  return (
    <div className="orders-page">
      <div className="orders-page-header" style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: '12px' }}>
        <Link to="/order/new" className="app-button app-button-primary">
          Створити нове замовлення
        </Link>
        <PageHeading title="Замовлення" />
      </div>

      {isLoading ? (
        <Loader message="Завантажуємо список замовлень..." />
      ) : error ? (
        <ErrorMessage message={error} onRetry={fetchOrders} />
      ) : orders.length === 0 ? (
        <EmptyState title="У системі ще немає жодного замовлення">
          <p>Створіть перше замовлення з каталогу меню або перейдіть до форми створення.</p>
          <Link to="/menu" className="app-button app-button-primary">
            Перейти до меню
          </Link>
        </EmptyState>
      ) : (
        <>
          {flashMessage && (
            <div className="flash-message-success">
              {flashMessage}
            </div>
          )}
          <ul className="orders-list">
            {orders.map((order) => {
          const orderDishes = getOrderDishes(order);
          const totalSum =
            order.totalPrice ??
            orderDishes.reduce((sum, item) => sum + item.price * item.quantity, 0);

          return (
            <li key={order.id} className="order-card">
              <h3>Замовлення #{order.id}</h3>

              {order.clientName && (
                <p><strong>Клієнт:</strong> {order.clientName}</p>
              )}
              {order.clientPhone && (
                <p><strong>Телефон:</strong> {order.clientPhone}</p>
              )}
              {(order.clientAddress || order.address) && (
                <p><strong>Адреса:</strong> {order.clientAddress || order.address}</p>
              )}

              <div className="order-dishes-summary">
                <strong>Склад замовлення:</strong>
                {orderDishes.length > 0 ? (
                  <ul>
                    {orderDishes.map((item) => (
                      <li key={item.dishId}>
                        {item.name} — {item.quantity} шт. ({item.price * item.quantity} грн)
                      </li>
                    ))}
                  </ul>
                ) : (
                  <span> Невідома страва</span>
                )}
              </div>

              {totalSum > 0 && (
                <p className="price">
                  <strong>Загальна сума:</strong> {totalSum} грн
                </p>
              )}

              <p>
                <strong>Коментар: </strong>
                {order.comment || order.purpose || 'Без коментаря'}
              </p>
              <p>
                <strong>Прибори: </strong>
                {order.needsCutlery || order.needsHelp ? 'Потрібні' : 'Не потрібні'}
              </p>

              <div className="order-card-actions">
                <Link
                  to={`/order/${order.id}/edit`}
                  className="edit-order-button"
                >
                  Редагувати замовлення
                </Link>
                <AppButton
                  className="delete-order-button"
                  variant="secondary"
                  onClick={() => handleDelete(order.id)}
                  disabled={isDeleting !== null}
                >
                  {isDeleting === order.id ? 'Видалення...' : 'Видалити'}
                </AppButton>
              </div>
            </li>
          );
            })}
          </ul>
        </>
      )}
    </div>
  );
}