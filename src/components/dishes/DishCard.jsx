import AvailabilityBadge from "./AvailabilityBadge";
import {useState} from "react";
import AppButton from "../ui/AppButton";
import {Link, useSearchParams } from 'react-router-dom';

export default function DishCard({ dish, quantity=0}) {
    const selected = quantity > 0
    const [detailsOpen, setDetailsOpen]=useState(false)
    const descriptionId=`dish-description-${dish.id}`
    const [searchParams] = useSearchParams();
    const editOrderId = searchParams.get('editOrderId');

    return (
        <article className={`dish-card ${selected? 'selected': ''}`}>

            <div className="dish-card-info">
                <h3 className="dish-card-name">
                    <Link to={
                        editOrderId
                            ? `/menu/${dish.id}?editOrderId=${editOrderId}`
                            : `/menu/${dish.id}`
                    }>
                        {dish.name}
                    </Link>
                </h3>
                
                <p className="price">Ціна: {dish.price} грн</p>
                <p className="availability">
                    <AvailabilityBadge available={dish.available} />
                </p>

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

            </div>
            <img src={dish.image} alt={dish.name} className="dish-card-image" />
        </article>
    )
}
