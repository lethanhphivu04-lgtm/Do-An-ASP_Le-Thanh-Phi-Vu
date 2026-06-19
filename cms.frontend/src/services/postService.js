import axiosClient from '../api/axiosClient';

// Dịch vụ gọi Web API bài viết tin tức
const postService = {
    getAll: (filters = {}) => axiosClient.get('/posts', { params: filters }),
    getById: (id) => axiosClient.get(`/posts/${id}`),
};

export default postService;
