import React, { createContext, useContext, useState, useEffect } from 'react';

const CartContext = createContext();
export const useCart = () => useContext(CartContext);

const STORAGE_KEY = 'autocare_cart';

export function CartProvider({ children }) {
    // Nạp giỏ hàng từ localStorage để giữ trạng thái khi tải lại trang
    const [items, setItems] = useState(() => {
        try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || []; }
        catch { return []; }
    });

    useEffect(() => {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    }, [items]);

    // Thêm sản phẩm vào giỏ (gộp số lượng nếu đã có), chặn vượt tồn kho
    const addToCart = (product, quantity = 1) => {
        setItems((prev) => {
            const existing = prev.find((i) => i.id === product.id);
            const currentQty = existing ? existing.quantity : 0;
            const newQty = Math.min(currentQty + quantity, product.stockQuantity);
            if (existing) {
                return prev.map((i) => (i.id === product.id ? { ...i, quantity: newQty } : i));
            }
            return [...prev, {
                id: product.id,
                name: product.name,
                price: product.price,
                imageUrl: product.imageUrl,
                stockQuantity: product.stockQuantity,
                quantity: newQty,
            }];
        });
    };

    const updateQuantity = (id, quantity) => {
        setItems((prev) => prev.map((i) => {
            if (i.id !== id) return i;
            const q = Math.max(1, Math.min(quantity, i.stockQuantity));
            return { ...i, quantity: q };
        }));
    };

    const removeFromCart = (id) => setItems((prev) => prev.filter((i) => i.id !== id));
    const clearCart = () => setItems([]);

    // Badge: tổng số lượng; tổng tiền
    const totalCount = items.reduce((sum, i) => sum + i.quantity, 0);
    const totalPrice = items.reduce((sum, i) => sum + i.price * i.quantity, 0);

    return (
        <CartContext.Provider value={{ items, addToCart, updateQuantity, removeFromCart, clearCart, totalCount, totalPrice }}>
            {children}
        </CartContext.Provider>
    );
}
