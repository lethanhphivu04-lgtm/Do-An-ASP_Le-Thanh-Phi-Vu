import axiosClient from '../api/axiosClient';

// Dịch vụ "Xe của tôi" — xe đã lưu của khách hàng (đặt lịch / tra cứu không phải nhập lại)
const customerVehicleService = {
    getByCustomer: (customerId) => axiosClient.get('/customervehicles', { params: { customerId } }),
    create: (data) => axiosClient.post('/customervehicles', data),
    update: (id, data) => axiosClient.put(`/customervehicles/${id}`, data),
    remove: (id, customerId) => axiosClient.delete(`/customervehicles/${id}`, { params: { customerId } }),
};

export default customerVehicleService;
