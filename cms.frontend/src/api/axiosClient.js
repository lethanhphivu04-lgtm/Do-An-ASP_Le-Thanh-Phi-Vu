import axios from 'axios';

// Trục HTTP Client chung - đọc Base URL từ biến môi trường (.env)
const axiosClient = axios.create({
    baseURL: process.env.REACT_APP_API_URL,
    headers: { 'Content-Type': 'application/json' },
});

// Interceptor: trả thẳng phần data của response cho gọn khi gọi service
axiosClient.interceptors.response.use(
    (response) => response.data,
    (error) => Promise.reject(error)
);

export default axiosClient;
