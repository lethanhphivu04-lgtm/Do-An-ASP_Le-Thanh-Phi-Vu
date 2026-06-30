import React, { createContext, useContext, useState } from 'react';

const AuthContext = createContext();
export const useAuth = () => useContext(AuthContext);

const STORAGE_KEY = 'autocare_customer';

export function AuthProvider({ children }) {
    const [customer, setCustomer] = useState(() => {
        try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || null; }
        catch { return null; }
    });

    const login = (data) => {
        setCustomer(data);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    };

    // Cập nhật lại thông tin khách hàng đang đăng nhập (sau khi sửa hồ sơ)
    const updateCustomer = (data) => {
        setCustomer(data);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    };

    const logout = () => {
        setCustomer(null);
        localStorage.removeItem(STORAGE_KEY);
    };

    return (
        <AuthContext.Provider value={{ customer, login, updateCustomer, logout, isLoggedIn: !!customer }}>
            {children}
        </AuthContext.Provider>
    );
}
