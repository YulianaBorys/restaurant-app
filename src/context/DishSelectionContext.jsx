import {useState} from "react";
import {MENU_ITEMS} from "../data/restaurantData";
import DishSelectionContext from "./dishSelectionContext";

export function DishSelectionProvider({children}) {
    const [cart, setCart] = useState([]);

    function toggleDish(id) {
        if (!MENU_ITEMS.some((item) => item.id === id)) {
            return;
        }
        setCart((prev) => {
            const exists = prev.some((entry) => entry.dishId === id);
            if (exists) {
                return prev.filter((entry) => entry.dishId !== id);
            } 
            return [...prev, { dishId: id, quantity: 1 }];
        });
    }

    function updateQuantity(id, qua) {
        setCart((prev) => prev.map((entry) =>  entry.dishId === id ? { ...entry, quantity: entry.quantity+qua } : entry ).filter((entry) => entry.quantity > 0));
    }

    function clearSelection() {
        setCart([]);
    }

    const isSelected = (id) => cart.some((entry) => entry.dishId === id);
    const totalCount = cart.reduce((total, entry) => total + entry.quantity, 0);

    return (
        <DishSelectionContext.Provider value={{ cart, toggleDish, updateQuantity, clearSelection, isSelected, totalCount }}>
            {children}
        </DishSelectionContext.Provider>
    );
}
