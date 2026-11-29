import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import OrderForm from '../components/orders/OrderForm';
import PageHeading from '../components/ui/PageHeading';
import Loader from '../components/ui/Loader';
import NotFoundPage from './NotFoundPage';
import { useOrders } from '../context/orderContext.js';
import AppButton from '../components/ui/AppButton.jsx';
import { MENU_ITEMS } from '../data/restaurantData.js';
import useDishSelection from '../hooks/useDishSelection.js';

export default function OrderEditPage({ dishes = MENU_ITEMS }) {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const { orders, isLoading, updateOrder } = useOrders();
  const { cart, clearSelection } = useDishSelection();

  const order = orders.find((entry) => entry.id === orderId);

  // Локальні зміни кількості або видалення страв користувачем під час редагування
  // Формат: { [dishId]: quantity } (якщо 0 — страва прибрана)
  const [editedQuantities, setEditedQuantities] = useState({});

  if (isLoading) {
    return <Loader message="Завантаження даних замовлення..." />;
  }

  if (!order) {
    return (
      <NotFoundPage
        title="404: Замовлення не знайдено"
        message="Замовлення з таким ідентифікатором відсутнє в системі"
      />
    );
  }

  // 1. Базові страви, які вже були у цьому замовленні
  const baseItems =
    Array.isArray(order.items) && order.items.length > 0
      ? order.items
      : (() => {
          const singleDish = dishes.find((d) => String(d.id) === String(order.dishId));
          return singleDish
            ? [{ dishId: singleDish.id, name: singleDish.name, price: singleDish.price, quantity: order.quantity ?? 1 }]
            : [];
        })();

  // 2. Об'єднуємо базові страви замовлення + щойно обрані з меню (cart)
  const mergedMap = new Map();
  baseItems.forEach((item) => {
    mergedMap.set(item.dishId, { ...item });
  });

  cart.forEach((cartEntry) => {
    const dishInfo = dishes.find((d) => String(d.id) === String(cartEntry.dishId));
    if (!dishInfo) return;

    if (mergedMap.has(dishInfo.id)) {
      const existing = mergedMap.get(dishInfo.id);
      mergedMap.set(dishInfo.id, {
        ...existing,
        quantity: existing.quantity + cartEntry.quantity,
      });
    } else {
      mergedMap.set(dishInfo.id, {
        dishId: dishInfo.id,
        name: dishInfo.name,
        price: dishInfo.price,
        quantity: cartEntry.quantity,
      });
    }
  });

  // 3. Застосовуємо локальні натискання + / − на цій сторінці
  const orderItems = Array.from(mergedMap.values())
    .map((item) => {
      if (Object.prototype.hasOwnProperty.call(editedQuantities, item.dishId)) {
        return { ...item, quantity: editedQuantities[item.dishId] };
      }
      return item;
    })
    .filter((item) => item.quantity > 0);

  function handleUpdateItemQuantity(dishId, currentQty, delta) {
    setEditedQuantities((prev) => ({
      ...prev,
      [dishId]: Math.max(0, currentQty + delta),
    }));
  }

  const totalPrice = orderItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  const totalQuantity = orderItems.reduce(
    (sum, item) => sum + item.quantity,
    0
  );

  async function handleSubmitSuccess(formData) {
    await updateOrder(order.id, {
      ...formData,
      items: orderItems,
      totalPrice,
      dishId: orderItems[0]?.dishId ?? order.dishId,
      quantity: totalQuantity || formData.quantity,
    });

    if (cart.length > 0) {
      clearSelection();
    }

    navigate('/order', {
      replace: true,
      state: { flashMessage: `Замовлення ${order.id} успішно оновлено!` },
    });
  }

  function handleCancel() {
    if (cart.length > 0) {
      clearSelection();
    }
    navigate('/order');
  }

  const initialValues = {
    clientName: order.clientName ?? '',
    clientPhone: order.clientPhone ?? '',
    clientAddress: order.clientAddress ?? '',
    quantity: totalQuantity || order.quantity || 1,
    comment: order.comment ?? order.purpose ?? '',
    needsCutlery: order.needsCutlery ?? order.needsHelp ?? false,
  };

  return (
    <div className="order-edit-page">
      <PageHeading className="order-edit-page-title" title={`Редагування замовлення ${order.id}`} />

      <div className="selected-dishes-box">
        <h3>Страви у замовленні:</h3>

        {orderItems.length === 0 ? (
          <p>У замовленні поки немає страв. Додайте страву з меню.</p>
        ) : (
          orderItems.map((item) => (
            <div key={item.dishId} className="cart-item-row">
              <div className="order-edit-page-name">
                <strong>{item.name}</strong> — {item.price} грн × {item.quantity} шт. ={' '}
                <strong>{item.price * item.quantity} грн</strong>
              </div>

              <div className="quantity-controls">
                <AppButton
                  variant="secondary"
                  className="quantity-control"
                  aria-label={`Зменшити кількість ${item.name}`}
                  onClick={() => handleUpdateItemQuantity(item.dishId, item.quantity, -1)}
                >
                  −
                </AppButton>
                <span className="quantity">{item.quantity}</span>
                <AppButton
                  variant="secondary"
                  className="quantity-control"
                  aria-label={`Збільшити кількість ${item.name}`}
                  onClick={() => handleUpdateItemQuantity(item.dishId, item.quantity, 1)}
                >
                  +
                </AppButton>
              </div>
            </div>
          ))
        )}

        <div className='edit-page-add-dish'>
          <Link
            to={`/menu?editOrderId=${order.id}`}
            className="app-button app-button-secondary"
          >
            + Обрати ще страви з меню
          </Link>
        </div>

        <p className="cart-total">
          Разом до сплати: <strong>{totalPrice} грн</strong>
        </p>
      </div>

      <OrderForm
        key={`edit-${order.id}`}
        initialValues={initialValues}
        onSubmitSuccess={handleSubmitSuccess}
        onCancel={handleCancel}
        submitLabel="Зберегти зміни"
      />
    </div>
  );
}