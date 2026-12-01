import { describe, it, expect } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { MemoryRouter, useNavigate } from 'react-router-dom';
import { DishSelectionProvider } from '../context/DishSelectionContext.jsx';
import useDishSelection from '../hooks/useDishSelection';

function Wrapper({ children }) {
    return (
        <MemoryRouter initialEntries={['/menu']}>
            <DishSelectionProvider>
                {children}
            </DishSelectionProvider>
        </MemoryRouter>
    );
}

describe('DishSelectionProvider', () => {
    it('розділяє кошики створення та редагування замовлення', () => {
        const { result } = renderHook(
            () => ({
                ...useDishSelection(),
                navigate: useNavigate()
            }),
            { wrapper: Wrapper }
        );

        act(() => {
            result.current.toggleDish(1);
        });

        expect(result.current.cart).toEqual([
            { dishId: 1, quantity: 1 }
        ]);

        act(() => {
            result.current.setEditDraft({
                orderId: 'ord-001',
                items: []
            });

            result.current.navigate('/menu?editOrderId=ord-001');
        });

        expect(result.current.cart).toEqual([]);
        expect(result.current.isSelectingForEdit).toBe(true);

        act(() => {
            result.current.toggleDish(1);
            result.current.updateQuantity(1, 2);
        });

        expect(result.current.cart).toEqual([
            { dishId: 1, quantity: 3 }
        ]);

        act(() => {
            result.current.navigate('/menu');
        });

        expect(result.current.cart).toEqual([
            { dishId: 1, quantity: 1 }
        ]);

        expect(result.current.isSelectingForEdit).toBe(false);

        act(() => {
            result.current.navigate('/order/ord-002/edit');
        });

        expect(result.current.cart).toEqual([
            { dishId: 1, quantity: 1 }
        ]);

        act(() => {
            result.current.navigate('/order/ord-001/edit');
        });

        expect(result.current.cart).toEqual([
            { dishId: 1, quantity: 3 }
        ]);

        act(() => {
            result.current.clearEditSelection();
            result.current.setEditDraft(null);
            result.current.navigate('/menu');
        });

        expect(result.current.cart).toEqual([
            { dishId: 1, quantity: 1 }
        ]);
    });
});