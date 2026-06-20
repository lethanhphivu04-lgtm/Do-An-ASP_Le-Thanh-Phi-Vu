import axiosClient from '../api/axiosClient';

// Dịch vụ tài khoản khách hàng
const customerService = {
    register: (data) => axiosClient.post('/customers/register', data),
    login: (data) => axiosClient.post('/customers/login', data),
    forgotPassword: (data) => axiosClient.post('/customers/forgot-password', data),
    resetPassword: (data) => axiosClient.post('/customers/reset-password', data),
};

export default customerService;
