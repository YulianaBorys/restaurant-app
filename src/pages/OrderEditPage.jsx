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
  
  const {
    cart,
    editDraft,
    setEditDraft,
    clearEditSelection
} = useDishSelection();

  const order = orders.find((entry) => entry.id === orderId);

  const [editedQuantities, setEditedQuantities] = useState({});
  const [editedFormData, setEditedFormData] = useState(null);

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

  const baseItems =
    editDraft?.orderId === order.id
        ? editDraft.items
        : Array.isArray(order.items) && order.items.length > 0
      ? order.items
      : (() => {
          const singleDish = dishes.find((d) => String(d.id) === String(order.dishId));
          return singleDish
            ? [{ dishId: singleDish.id, name: singleDish.name, price: singleDish.price, quantity: order.quantity ?? 1 }]
            : [];
        })();

  const mergedMap = new Map();
  baseItems.forEach((item) => {
    mergedMap.set(item.dishId, { ...item });
  });

  const additionalItems =
    editDraft?.orderId === order.id ? cart : [];

    additionalItems.forEach((cartEntry) => {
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
    if (orderItems.length === 0) {
        throw new Error("Додайте хоча б одну страву до замовлення");
    }

    await updateOrder(order.id, {
      ...formData,
      items: orderItems,
      totalPrice,
      dishId: orderItems[0].dishId,
      quantity: totalQuantity,
    });

    if (editDraft?.orderId === order.id) {
      clearEditSelection();
      setEditDraft(null);
    }

    navigate('/order', {
      replace: true,
      state: { flashMessage: `Замовлення ${order.id} успішно оновлено!` },
    });
  }

  function handleCancel() {
    if (editDraft?.orderId === order.id) {
        clearEditSelection();
        setEditDraft(null);
    }

    navigate('/order');
  }

  const initialValues = editedFormData ??
    (editDraft?.orderId === order.id
        ? editDraft.formData
        : null) ??
    {
        clientName: order.clientName ?? '',
        clientPhone: order.clientPhone ?? '',
        clientAddress: order.clientAddress ?? '',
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
           onClick={() => {
            setEditDraft({
                orderId: order.id,
                items: orderItems,
                formData: initialValues
            });

            clearEditSelection();
          }}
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
        onValuesChange={setEditedFormData}
        onSubmitSuccess={handleSubmitSuccess}
        onCancel={handleCancel}
        submitLabel="Зберегти зміни"
    />
    </div>
  );
}