import axiosClient from '../api/axiosClient';

// Dịch vụ đặt lịch hẹn bảo dưỡng tại gara
const appointmentService = {
    getServices: () => axiosClient.get('/appointments/services'),
    book: (data) => axiosClient.post('/appointments', data),
};

export default appointmentService;
