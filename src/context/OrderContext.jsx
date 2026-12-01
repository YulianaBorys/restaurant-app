import { useState, useEffect, useCallback, useRef } from 'react';
import { OrderContext } from './orderContext.js';
import { orderService } from '../services/index.js';

export function OrderProvider({ children }) {
    const [orders, setOrders] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError]=useState(null)
    const activeRequestRef = useRef(null);

    const fetchOrders = useCallback( async () => {
        activeRequestRef.current?.abort();
        const controller = new AbortController();
        activeRequestRef.current = controller;

        setIsLoading(true);
        setError(null)

        try {
            const data = await orderService.getAll(controller.signal);
            if (activeRequestRef.current === controller && !controller.signal.aborted) {
                setOrders(data);
                setIsLoading(false);
            }
        } catch (err) {
            if (activeRequestRef.current === controller && !controller.signal.aborted) {
                setError(err.message || 'Помилка завантаження');
                setIsLoading(false);
            }
        }
    },[]);

    useEffect(() => {
        const timeoutId = setTimeout(() => {
            fetchOrders();
        }, 0);

        return () => {
            clearTimeout(timeoutId);
            activeRequestRef.current?.abort();
        };
    }, [fetchOrders]);

    const addOrder = async (newOrderData) => {
        const created = await orderService.create(newOrderData);
        await fetchOrders()
        return created;
    };

    const updateOrder = async (id, updateData) => {
        const updated = await orderService.update(id, updateData);
        await fetchOrders()
        return updated;
    };

    const deleteOrder = async (id) => {
        await orderService.delete(id);
        await fetchOrders()
    };

    return (
        <OrderContext.Provider
            value={{
                orders,
                isLoading,
                error,
                fetchOrders,
                addOrder,
                updateOrder,
                deleteOrder,
            }}
        >
            {children}
        </OrderContext.Provider>
    );
}