import axiosClient from '../api/axiosClient';

// Dịch vụ đặt lịch hẹn bảo dưỡng tại gara
const appointmentService = {
    getServices: () => axiosClient.get('/appointments/services'),
    // Các khung giờ còn mở & còn chỗ (do admin tạo) để khách chọn ở bước "Ngày giờ"
    getSlots: () => axiosClient.get('/appointments/slots'),
    book: (data) => axiosClient.post('/appointments', data),
};

export default appointmentService;
