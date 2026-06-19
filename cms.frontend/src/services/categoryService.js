import axiosClient from '../api/axiosClient';

// Dịch vụ danh mục: blog (categories) và ngành hàng sản phẩm (categoryproducts)
const categoryService = {
    getBlogCategories: () => axiosClient.get('/categories'),
    getProductCategories: () => axiosClient.get('/categoryproducts'),
};

export default categoryService;
