import {Link, useParams} from 'react-router-dom'
import PageHeading from '../components/ui/PageHeading'
import AppButton from '../components/ui/AppButton'
import AvailabilityBadge from '../components/dishes/AvailabilityBadge'
import useDishSelection from '../hooks/useDishSelection'
import NotFoundPage from './NotFoundPage'

export default function DishDetailsPage({dishes}){
    const {dishId}=useParams()
    
    const {
        cart,
        toggleDish,
        updateQuantity,
        totalCount,
        editDraft,
        isSelectingForEdit
    } = useDishSelection();

    const editOrderId = isSelectingForEdit
        ? editDraft.orderId
        : null;
    
    const dish=dishes.find((entry)=>String(entry.id) === dishId)


    if(!dish){
        return(
            <NotFoundPage
            title="404: Страва не знайдена"
            message="Перевірте адресу або оберіть іншу страву з меню"
            />
        )
    }

    const cartEntry=cart.find((entry)=>entry.dishId === dish.id)
    const quantity=cartEntry ? cartEntry.quantity : 0

    return(
        <div className="dish-details-page">
            <PageHeading title={dish.name}/>
            <p className="dish-details-category">Категорія: {dish.category}</p>
            <p className="dish-details-description">{dish.description}</p>
            <p className="dish-details-allergens">Алергени: {(dish.allergens ?? []).join(", ") || "Немає"}</p>
            <p className="dish-details-price">Ціна: {dish.price} грн</p>
            <p className="delivery-note">
                <AvailabilityBadge available={dish.available} />
            </p>
            <img src={dish.image} alt={dish.name} className="image"/>

            <div className="actions">
                {dish.available && (
                    quantity === 0 ? (
                        <AppButton
                            className="dish-select-button"
                            onClick={() => toggleDish(dish.id)}>
                                Додати до замовлення
                        </AppButton>
                    ) : (
                        <div className="quantity-controls">
                            <AppButton
                                className='quantity-control'
                                aria-label={`Зменшити кількість ${dish.name}`}
                                onClick={() => updateQuantity(dish.id, - 1)}>
                                    -
                            </AppButton>
                            <span className="quantity">{quantity}</span>
                            <AppButton
                                className='quantity-control'
                                aria-label={`Збільшити кількість ${dish.name}`}
                                onClick={() => updateQuantity(dish.id, 1)}>
                                    +
                            </AppButton>
                        </div>
                    )
                )}
                {(totalCount > 0 || editOrderId) && (
                    <Link to={
                        editOrderId
                            ? `/order/${editOrderId}/edit`
                            : "/order/new"
                    }>
                        {editOrderId
                            ? "Повернутися до редагування замовлення"
                            : "Перейти до замовлення"}
                    </Link>
                )}

                <Link
                    to={editOrderId
                        ? `/menu?editOrderId=${editOrderId}`
                        : "/menu"}
                    className="dish-select-button"
                >
                    Повернутись до меню
                </Link>
            </div>
        </div>
    )
} 
