import { useState } from "react";
import { useLocation } from "react-router-dom";
import { MENU_ITEMS } from "../data/restaurantData";
import DishSelectionContext from "./dishSelectionContext";

export function DishSelectionProvider({ children }) {
    const [newCart, setNewCart] = useState([]);
    const [editCart, setEditCart] = useState([]);
    const [editDraft, setEditDraft] = useState(null);
    const [newFormData, setNewFormData] = useState(null);

    const { pathname, search } = useLocation();

    const editOrderId = new URLSearchParams(search).get("editOrderId");

    const isSelectingForEdit = Boolean(
        editDraft &&
        editOrderId === editDraft.orderId &&
        (pathname === "/menu" || pathname.startsWith("/menu/"))
    );

    const isEditing = Boolean(
        editDraft &&
        (
            isSelectingForEdit ||
            pathname === `/order/${editDraft.orderId}/edit`
        )
    );

    const cart = isEditing ? editCart : newCart;
    const setCart = isEditing ? setEditCart : setNewCart;

    function toggleDish(id) {
        if (!MENU_ITEMS.some((item) => item.id === id && item.available)) {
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
        setCart((prev) =>
            prev.map((entry) =>
                entry.dishId === id
                    ? { ...entry, quantity: entry.quantity + qua }
                    : entry
            ).filter((entry) => entry.quantity > 0)
        );
    }

    function clearSelection() {
        setCart([]);
    }

    function clearEditSelection() {
        setEditCart([]);
    }

    const isSelected = (id) =>
        cart.some((entry) => entry.dishId === id);

    const totalCount = cart.reduce(
        (total, entry) => total + entry.quantity, 0
    );

    return (
        <DishSelectionContext.Provider value={{
            cart,
            toggleDish,
            updateQuantity,
            clearSelection,
            isSelected,
            totalCount,
            editDraft,
            setEditDraft,
            clearEditSelection,
            isSelectingForEdit,
            newFormData,
            setNewFormData,
        }}>
            {children}
        </DishSelectionContext.Provider>
    );
}