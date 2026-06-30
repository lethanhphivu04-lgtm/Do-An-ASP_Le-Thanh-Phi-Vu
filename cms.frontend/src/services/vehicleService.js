import axiosClient from '../api/axiosClient';

// Dịch vụ tra cứu dòng xe ↔ phụ tùng tương thích
const vehicleService = {
    getAll: (filters = {}) => axiosClient.get('/vehicles', { params: filters }),
    getBrands: () => axiosClient.get('/vehicles/brands'),
    getById: (id) => axiosClient.get(`/vehicles/${id}`),
    // Tra ngược: các dòng xe lắp vừa một phụ tùng (từ widget trang chi tiết sản phẩm)
    getByProduct: (productId) => axiosClient.get(`/vehicles/by-product/${productId}`),
};

export default vehicleService;
