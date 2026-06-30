import axiosClient from '../api/axiosClient';

// Dịch vụ tài khoản khách hàng
const customerService = {
    sendOtp: (data) => axiosClient.post('/customers/send-otp', data),
    register: (data) => axiosClient.post('/customers/register', data),
    login: (data) => axiosClient.post('/customers/login', data),
    socialLogin: (data) => axiosClient.post('/customers/social-login', data),
    forgotPassword: (data) => axiosClient.post('/customers/forgot-password', data),
    resetPassword: (data) => axiosClient.post('/customers/reset-password', data),
    updateProfile: (id, data) => axiosClient.put(`/customers/${id}`, data),
};

export default customerService;
