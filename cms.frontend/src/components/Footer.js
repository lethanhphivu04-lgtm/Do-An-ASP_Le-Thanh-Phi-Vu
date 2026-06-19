import React from 'react';

function Footer() {
    return (
        <footer className="bg-dark text-light mt-5 pt-4 pb-3">
            <div className="container">
                <div className="row">
                    <div className="col-md-4 mb-3">
                        <h5 className="text-primary fw-bold"><i className="fas fa-car-side"></i> AutoCare</h5>
                        <p className="small text-secondary">Hệ thống phân phối phụ tùng & chăm sóc xe — dầu nhớt, lốp xe, phụ tùng chính hãng.</p>
                    </div>
                    <div className="col-md-4 mb-3">
                        <h6 className="fw-bold">Liên hệ</h6>
                        <p className="small text-secondary mb-1"><i className="fas fa-map-marker-alt me-2"></i>123 Lê Lợi, Quận 1, TP.HCM</p>
                        <p className="small text-secondary mb-1"><i className="fas fa-phone me-2"></i>1900 1234</p>
                        <p className="small text-secondary"><i className="fas fa-envelope me-2"></i>hotro@autocare.vn</p>
                    </div>
                    <div className="col-md-4 mb-3">
                        <h6 className="fw-bold">Hỗ trợ</h6>
                        <p className="small text-secondary mb-1">Cẩm nang bảo dưỡng xe</p>
                        <p className="small text-secondary mb-1">Chính sách đổi trả</p>
                        <p className="small text-secondary">Đặt lịch bảo dưỡng</p>
                    </div>
                </div>
                <hr className="border-secondary" />
                <p className="text-center small text-secondary m-0">© 2026 ThanhVUcms.AutoCare — Đồ án môn học ASP.NET.</p>
            </div>
        </footer>
    );
}

export default Footer;
