import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import productService from '../../services/productService';
import categoryService from '../../services/categoryService';
import ProductCard from '../../components/ProductCard';

function Shop() {
    const [searchParams, setSearchParams] = useSearchParams();
    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);

    // Bộ lọc khởi tạo từ query string trên URL
    const [categoryId, setCategoryId] = useState(searchParams.get('categoryId') || '');
    const [keyword, setKeyword] = useState(searchParams.get('keyword') || '');
    const [minPrice, setMinPrice] = useState('');
    const [maxPrice, setMaxPrice] = useState('');

    // Đồng bộ khi người dùng tìm kiếm từ Header (URL đổi) -> cập nhật state
    useEffect(() => {
        setCategoryId(searchParams.get('categoryId') || '');
        setKeyword(searchParams.get('keyword') || '');
    }, [searchParams]);

    useEffect(() => {
        categoryService.getProductCategories().then(setCategories).catch(console.error);
    }, []);

    const fetchProducts = useCallback(() => {
        setLoading(true);
        const filters = {};
        if (categoryId) filters.categoryProductId = categoryId;
        if (keyword) filters.keyword = keyword;
        if (minPrice) filters.minPrice = minPrice;
        if (maxPrice) filters.maxPrice = maxPrice;
        productService.getAll(filters)
            .then(setProducts)
            .catch((e) => console.error('Lỗi tải sản phẩm:', e))
            .finally(() => setLoading(false));
    }, [categoryId, keyword, minPrice, maxPrice]);

    useEffect(() => { fetchProducts(); }, [fetchProducts]);

    const selectCategory = (id) => {
        setCategoryId(id);
        // Cập nhật URL cho thân thiện, giữ keyword nếu có
        const params = {};
        if (id) params.categoryId = id;
        if (keyword) params.keyword = keyword;
        setSearchParams(params);
    };

    const clearFilters = () => {
        setCategoryId(''); setKeyword(''); setMinPrice(''); setMaxPrice('');
        setSearchParams({});
    };

    return (
        <div className="container py-4">
            <h3 className="fw-bold mb-4">Cửa hàng</h3>
            <div className="row">
                {/* CỘT TRÁI: Bộ lọc */}
                <aside className="col-lg-3 mb-4">
                    <div className="card border-0 shadow-sm">
                        <div className="card-body">
                            <h6 className="fw-bold">Ngành hàng</h6>
                            <div className="list-group list-group-flush mb-3">
                                <button className={`list-group-item list-group-item-action border-0 px-2 ${!categoryId ? 'fw-bold text-primary' : ''}`}
                                    onClick={() => selectCategory('')}>Tất cả</button>
                                {categories.map((c) => (
                                    <button key={c.id}
                                        className={`list-group-item list-group-item-action border-0 px-2 ${String(categoryId) === String(c.id) ? 'fw-bold text-primary' : ''}`}
                                        onClick={() => selectCategory(c.id)}>{c.name}</button>
                                ))}
                            </div>

                            <h6 className="fw-bold">Khoảng giá (₫)</h6>
                            <div className="d-flex gap-2 mb-2">
                                <div className="flex-fill">
                                    <label htmlFor="price-min" className="visually-hidden">Giá từ</label>
                                    <input id="price-min" type="number" className="form-control form-control-sm"
                                        placeholder="Từ" value={minPrice}
                                        onChange={(e) => setMinPrice(e.target.value)} min="0" />
                                </div>
                                <div className="flex-fill">
                                    <label htmlFor="price-max" className="visually-hidden">Giá đến</label>
                                    <input id="price-max" type="number" className="form-control form-control-sm"
                                        placeholder="Đến" value={maxPrice}
                                        onChange={(e) => setMaxPrice(e.target.value)} min="0" />
                                </div>
                            </div>
                            <button className="btn btn-outline-secondary btn-sm w-100" onClick={clearFilters}>
                                <i className="fas fa-rotate-left"></i> Xóa bộ lọc
                            </button>
                        </div>
                    </div>
                </aside>

                {/* CỘT PHẢI: Lưới sản phẩm */}
                <main className="col-lg-9">
                    {keyword && <p className="text-muted">Kết quả cho từ khóa: <strong>{keyword}</strong></p>}
                    {loading ? (
                        <div className="text-center py-5"><div className="spinner-border text-primary"></div></div>
                    ) : products.length === 0 ? (
                        <div className="text-center py-5 bg-white rounded border">
                            <i className="fas fa-box-open fa-3x text-muted mb-3"></i>
                            <p className="text-muted m-0">Không tìm thấy sản phẩm nào phù hợp với tiêu chí của bạn.</p>
                        </div>
                    ) : (
                        <div className="row g-4">
                            {products.map((p) => (
                                <div className="col-6 col-md-4" key={p.id}><ProductCard product={p} /></div>
                            ))}
                        </div>
                    )}
                </main>
            </div>
        </div>
    );
}

export default Shop;
