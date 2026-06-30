import React from 'react';
import { BrowserRouter, Routes, Route, Outlet } from 'react-router-dom';
import { CartProvider } from './context/CartContext';
import { AuthProvider } from './context/AuthContext';
import Header from './components/Header';
import Footer from './components/Footer';
import Home from './pages/Home';
import Shop from './pages/Shop';
import ProductDetail from './pages/ProductDetail';
import Blog from './pages/Blog';
import BlogDetail from './pages/BlogDetail';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import Appointment from './pages/Appointment';
import VehicleLookup from './pages/VehicleLookup';
import Orders from './pages/Orders';
import Profile from './pages/Profile';

// Bố cục chung: Header trên cùng, nội dung ở giữa, Footer dưới cùng
function Layout() {
    return (
        <>
            <Header />
            <main style={{ minHeight: '70vh' }}>
                <Outlet />
            </main>
            <Footer />
        </>
    );
}

// Trang tạm cho các mục sẽ hoàn thiện ở buổi sau
function ComingSoon() {
    return (
        <div className="container text-center py-5">
            <i className="fas fa-screwdriver-wrench fa-3x text-muted mb-3"></i>
            <h4>Trang đang được xây dựng</h4>
            <p className="text-muted">Tính năng này sẽ hoàn thiện trong các buổi tiếp theo.</p>
        </div>
    );
}

function App() {
    return (
        <AuthProvider>
            <CartProvider>
                <BrowserRouter>
                    <Routes>
                        <Route element={<Layout />}>
                            <Route path="/" element={<Home />} />
                            <Route path="/shop" element={<Shop />} />
                            <Route path="/product/:id" element={<ProductDetail />} />
                            <Route path="/blog" element={<Blog />} />
                            <Route path="/blog/:id" element={<BlogDetail />} />
                            <Route path="/lookup" element={<VehicleLookup />} />
                            {/* Alias: nút "Kiểm tra tương thích" ở trang sản phẩm dùng đường dẫn mô tả này */}
                            <Route path="/vehicle-lookup" element={<VehicleLookup />} />
                            <Route path="/appointment" element={<Appointment />} />
                            <Route path="/cart" element={<Cart />} />
                            <Route path="/checkout" element={<Checkout />} />
                            <Route path="/login" element={<Login />} />
                            <Route path="/register" element={<Register />} />
                            <Route path="/forgot-password" element={<ForgotPassword />} />
                            <Route path="/reset-password" element={<ResetPassword />} />
                            <Route path="/orders" element={<Orders />} />
                            <Route path="/account" element={<Profile />} />
                            <Route path="*" element={<ComingSoon />} />
                        </Route>
                    </Routes>
                </BrowserRouter>
            </CartProvider>
        </AuthProvider>
    );
}

export default App;
