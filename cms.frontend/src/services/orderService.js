import axiosClient from '../api/axiosClient';

// Dịch vụ đặt hàng
const orderService = {
    create: (data) => axiosClient.post('/orders', data),
    getMyOrders: (customerId) => axiosClient.get(`/orders/my/${customerId}`),
};

export default orderService;
