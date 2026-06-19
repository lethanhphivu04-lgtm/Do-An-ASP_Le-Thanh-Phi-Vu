import axiosClient from '../api/axiosClient';

// Dịch vụ tài khoản khách hàng
const customerService = {
    register: (data) => axiosClient.post('/customers/register', data),
    login: (data) => axiosClient.post('/customers/login', data),
};

export default customerService;
