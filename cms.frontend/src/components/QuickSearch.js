import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

// Thanh tìm kiếm nhanh nổi trên hero — đặc trưng trang phụ tùng ô tô
function QuickSearch() {
    const [keyword, setKeyword] = useState('');
    const navigate = useNavigate();

    const submit = (e) => {
        e.preventDefault();
        const q = keyword.trim();
        navigate(q ? `/shop?keyword=${encodeURIComponent(q)}` : '/shop');
    };

    return (
        <form onSubmit={submit} className="ac-quicksearch ac-panel p-2 p-md-3 d-flex flex-column flex-md-row gap-2">
            <div className="input-group flex-grow-1">
                <span className="input-group-text bg-white border-0">
                    <i className="fas fa-magnifying-glass text-muted"></i>
                </span>
                <input className="form-control border-0" placeholder="Tìm dầu nhớt, lốp, bugi, ắc quy..."
                    value={keyword} onChange={(e) => setKeyword(e.target.value)} />
            </div>
            <button className="btn btn-accent px-4"><i className="fas fa-bolt me-1"></i> Tìm nhanh</button>
        </form>
    );
}

export default QuickSearch;
