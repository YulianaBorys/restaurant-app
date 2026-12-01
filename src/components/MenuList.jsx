import EmptyState from "./ui/EmptyState";
import DishCard from "../components/dishes/DishCard";

export default function MenuList({
    items = [],
    cart = [],
    emptyTitle
}) {
    if (items.length === 0) {
        return (
            <EmptyState
                title={emptyTitle || "Наразі немає доступних страв."}
            />
        );
    }

    return (
        <div className="menu-list">
            {items.map((item) => {
                const cartEntry = cart.find(
                    (entry) => entry.dishId === item.id
                );

                const quantity = cartEntry ? cartEntry.quantity : 0;

                return (
                    <DishCard
                        key={item.id}
                        dish={item}
                        quantity={quantity}
                    />
                );
            })}
        </div>
    );
}