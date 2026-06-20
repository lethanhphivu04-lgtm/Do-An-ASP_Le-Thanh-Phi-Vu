import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { imageUrl, formatPrice, onImgError } from '../../utils/imageUrl';

function Cart() {
    const { items, updateQuantity, removeFromCart, totalPrice } = useCart();
    const navigate = useNavigate();

    if (items.length === 0) return (
        <div className="container py-5 text-center">
            <i className="fas fa-shopping-cart fa-3x text-muted mb-3"></i>
            <h5>Giỏ hàng của bạn đang trống</h5>
            <Link to="/shop" className="btn btn-primary mt-3">Tiếp tục mua sắm</Link>
        </div>
    );

    return (
        <div className="container py-4">
            <h3 className="fw-bold mb-4">Giỏ hàng</h3>
            <div className="row">
                <div className="col-lg-8">
                    <div className="card border-0 shadow-sm">
                        <div className="card-body p-0">
                            <table className="table align-middle mb-0">
                                <thead className="table-light">
                                    <tr><th>Sản phẩm</th><th>Đơn giá</th><th style={{ width: 140 }}>Số lượng</th><th>Thành tiền</th><th></th></tr>
                                </thead>
                                <tbody>
                                    {items.map((item) => (
                                        <tr key={item.id}>
                                            <td>
                                                <div className="d-flex align-items-center">
                                                    <img src={imageUrl(item.imageUrl)} alt={item.name} onError={onImgError}
                                                        style={{ width: 56, height: 56, objectFit: 'cover', borderRadius: 6 }} className="me-2" />
                                                    <span className="fw-semibold">{item.name}</span>
                                                </div>
                                            </td>
                                            <td>{formatPrice(item.price)}</td>
                                            <td>
                                                <div className="input-group input-group-sm" style={{ width: 120 }}>
                                                    <button className="btn btn-outline-secondary" onClick={() => updateQuantity(item.id, item.quantity - 1)}>−</button>
                                                    <input className="form-control text-center" value={item.quantity} readOnly />
                                                    <button className="btn btn-outline-secondary" onClick={() => updateQuantity(item.id, item.quantity + 1)}
                                                        disabled={item.quantity >= item.stockQuantity}>+</button>
                                                </div>
                                            </td>
                                            <td className="fw-bold text-primary">{formatPrice(item.price * item.quantity)}</td>
                                            <td>
                                                <button className="btn btn-sm btn-outline-danger" onClick={() => removeFromCart(item.id)}>
                                                    <i className="fas fa-trash"></i>
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>

                <div className="col-lg-4 mt-3 mt-lg-0">
                    <div className="card border-0 shadow-sm">
                        <div className="card-body">
                            <h6 className="fw-bold">Tổng đơn hàng</h6>
                            <div className="d-flex justify-content-between my-3">
                                <span>Tạm tính</span>
                                <span className="fw-bold fs-5 text-primary">{formatPrice(totalPrice)}</span>
                            </div>
                            <button className="btn btn-primary w-100" onClick={() => navigate('/checkout')}>
                                Tiến hành đặt hàng <i className="fas fa-arrow-right ms-1"></i>
                            </button>
                            <Link to="/shop" className="btn btn-link w-100 mt-2">Tiếp tục mua sắm</Link>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Cart;
