export const orders = [
    {
        id: 'ord-001',
        dishId: 1,
        clientName: 'Іван Петренко',
        clientPhone: '+380000000001',
        clientAddress: 'вул. Шевченка, 10',
        items: [
            {
                dishId: 1,
                name: 'Салат Цезар',
                price: 120,
                quantity: 2,
            },
        ],
        quantity: 2,
        totalPrice: 240,
        needsCutlery: true,
        comment: '',
        createdAt: '2026-11-28T12:00:00Z',
    },
    {
        id: 'ord-002',
        dishId: 3,
        clientName: 'Олена Коваль',
        clientPhone: '+380000000002',
        clientAddress: 'вул. Франка, 15',
        items: [
            {
                dishId: 3,
                name: 'Салат з тунцем',
                price: 130,
                quantity: 1,
            },
        ],
        quantity: 1,
        totalPrice: 130,
        needsCutlery: false,
        comment: 'Заїзд у двір',
        createdAt: '2026-11-28T13:00:00Z',
    },
];

export const initialOrders = [...orders];
export const initialOrder = orders[0];