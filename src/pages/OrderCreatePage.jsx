import { Link, useNavigate } from 'react-router-dom'
import PageHeading from '../components/ui/PageHeading'
import EmptyState from '../components/ui/EmptyState'
import AppButton from '../components/ui/AppButton'
import useDishSelection from '../hooks/useDishSelection'
import OrderForm from '../components/orders/OrderForm'
import { useOrders } from '../context/orderContext.js'

export default function OrderCreatePage({ dishes = [] }) {
  const navigate = useNavigate()
  const {
    cart,
    updateQuantity,
    clearSelection,
    newFormData,
    setNewFormData
  } = useDishSelection()

  const { addOrder } = useOrders()

  const selectedDishes = cart
    .map((entry) => {
      const dish = dishes.find((d) => String(d.id) === String(entry.dishId))
      return dish ? { ...dish, quantity: entry.quantity } : null
    })
    .filter(Boolean)

  const totalPrice = selectedDishes.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  )

  const totalQuantity = selectedDishes.reduce(
    (sum, item) => sum + item.quantity,
    0
  )


  if (selectedDishes.length === 0) {
    return (
      <div className="order-create-page">
        <PageHeading title="Створення нового замовлення" />
        <EmptyState title="Ви ще не обрали жодної страви">
          <p>Оберіть страви в меню, і вони автоматично з'являться тут.</p>
          <Link to="/menu" className="app-button app-button-primary">
            Перейти до меню
          </Link>
        </EmptyState>
      </div>
    )
  }


  async function handleSubmitSuccess(formData) {
    const newOrder = await addOrder({
      ...formData,

      items: selectedDishes.map((d) => ({
        dishId: d.id,
        name: d.name,
        price: d.price,
        quantity: d.quantity,
      })),
      totalPrice,

      dishId: selectedDishes[0].id,
      quantity: totalQuantity,
    })

    clearSelection() 
    setNewFormData(null);

    navigate('/order', {
      replace: true,
      state: { flashMessage: `Замовлення ${newOrder?.id ?? ''} успішно створено!` },
    })
  }

  function handleCancel() {
    clearSelection();
    setNewFormData(null);
    navigate('/menu', { replace: true });
  }

  return (
    <div className="order-create-page">
      <PageHeading className="order-edit-page-title" title="Створення нового замовлення" />

      <div className="selected-dishes-box">
        <h3>Обрані страви до замовлення:</h3>

        {selectedDishes.map((item) => (
          <div key={item.id} className="cart-item-row">
            <div className="order-create-page-name">
              <strong>{item.name}</strong> — {item.price} грн × {item.quantity} шт. ={' '}
              <strong>{item.price * item.quantity} грн</strong>
            </div>

            <div className="quantity-controls">
              <AppButton
                className="quantity-control"
                variant="secondary"
                aria-label={`Зменшити кількість ${item.name}`}
                onClick={() => updateQuantity(item.id, -1)}
              >
                −
              </AppButton>
              <span className="quantity">{item.quantity}</span>
              <AppButton
                className="quantity-control"
                variant="secondary"
                aria-label={`Збільшити кількість ${item.name}`}
                onClick={() => updateQuantity(item.id, 1)}
              >
                +
              </AppButton>
            </div>
          </div>
        ))}

        <p className="cart-total">
          Разом до сплати: <strong>{totalPrice} грн</strong>
        </p>

        <div className='create-page-add-dish'>
          <Link to="/menu" className="app-button app-button-secondary">
            + Додати ще страви з меню
          </Link>
        </div>
      </div>

      <OrderForm
        submitLabel="Підтвердити замовлення"
        initialValues={newFormData ?? {
            clientName: '',
            clientPhone: '',
            clientAddress: '',
            comment: '',
            needsCutlery: false,
        }}
        onValuesChange={setNewFormData}
        onSubmitSuccess={handleSubmitSuccess}
        onCancel={handleCancel}
      />
    </div>
  )
}