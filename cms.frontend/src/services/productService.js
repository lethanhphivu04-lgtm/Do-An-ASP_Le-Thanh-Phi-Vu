import axiosClient from '../api/axiosClient';

// Dịch vụ gọi Web API sản phẩm
const productService = {
    // Lấy danh sách sản phẩm kèm bộ lọc động (categoryProductId, keyword, minPrice, maxPrice)
    getAll: (filters = {}) => axiosClient.get('/products', { params: filters }),
    getById: (id) => axiosClient.get(`/products/${id}`),
    getNew: () => axiosClient.get('/products/new'),
    getHot: () => axiosClient.get('/products/hot'),
};

export default productService;
