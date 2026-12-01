import { describe, it, expect } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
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
            () => useDishSelection(),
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
        });

        expect(result.current.cart).toEqual([]);

        act(() => {
            result.current.toggleDish(1);
            result.current.updateQuantity(1, 2);
        });

        expect(result.current.cart).toEqual([
            { dishId: 1, quantity: 3 }
        ]);

        act(() => {
            result.current.clearEditSelection();
            result.current.setEditDraft(null);
        });

        expect(result.current.cart).toEqual([
            { dishId: 1, quantity: 1 }
        ]);
    });
});