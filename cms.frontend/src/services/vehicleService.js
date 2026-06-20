import axiosClient from '../api/axiosClient';

// Dịch vụ tra cứu dòng xe ↔ phụ tùng tương thích
const vehicleService = {
    getAll: (filters = {}) => axiosClient.get('/vehicles', { params: filters }),
    getBrands: () => axiosClient.get('/vehicles/brands'),
    getById: (id) => axiosClient.get(`/vehicles/${id}`),
};

export default vehicleService;
