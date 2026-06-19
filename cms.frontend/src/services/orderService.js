import axiosClient from '../api/axiosClient';

// Dịch vụ đặt hàng
const orderService = {
    create: (data) => axiosClient.post('/orders', data),
};

export default orderService;
