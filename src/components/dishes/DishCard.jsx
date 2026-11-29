import AvailabilityBadge from "./AvailabilityBadge";
import {useState} from "react";
import AppButton from "../ui/AppButton";
import {Link} from 'react-router-dom';

export default function DishCard({ dish, selected, onSelect }) {
    const [detailsOpen, setDetailsOpen]=useState(false)
    const descriptionId=`dish-description-${dish.id}`

    return (
        <article className={`dish-card ${selected? 'selected': ''}`}>

            <div className="dish-card-info">
                <h3 className="dish-card-name">
                    <Link to={`/menu/${dish.id}`}>{dish.name}</Link>
                </h3>
                
                <p className="price">Ціна: {dish.price} грн</p>
                {dish.deliveryAvailable === false ? (
                    <p className="delivery-note">Лише у закладі, без доставки</p>
                ) : (
                    <p className="availability"><AvailabilityBadge available={dish.available} /></p>
                )}

                    <AppButton 
                    className="dish-details-button"
                    variant="secondary"
                    onClick={() => setDetailsOpen(previous => !previous)} 
                    aria-expanded={detailsOpen} 
                    aria-controls={descriptionId}>
                        {detailsOpen ? "Приховати склад" : "Показати склад"}
                    </AppButton>

                    <p id={descriptionId} hidden={!detailsOpen} className="description">
                        {dish.description}
                    </p>
                    <p className="allergens" hidden={!detailsOpen}>
                        Алергени: {(dish.allergens ?? []).join(", ") || "Немає"}
                    </p>

                    {onSelect && dish.deliveryAvailable !== false && (
                        <AppButton className="dish-select-button" variant={selected? "secondary": "primary"}
                        onClick={() => onSelect(dish.id)} >
                        
                    {selected? "Ця страва вибрана": "Обрати страву"}
                </AppButton>
                )}
                </div>
                <img src={dish.image} alt={dish.name} className="dish-card-image" />
        </article>
    )
}
