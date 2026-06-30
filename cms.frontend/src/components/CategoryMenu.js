import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import categoryService from '../services/categoryService';
import { imageUrl, onImgError } from '../utils/imageUrl';

// Icon mặc định theo tên danh mục
const CAT_ICONS = {
    'dầu nhớt': 'fa-oil-can',
    'lốp xe': 'fa-record-vinyl',
    'ắc quy': 'fa-car-battery',
    'phụ tùng': 'fa-gears',
    'điện xe': 'fa-bolt',
    'chăm sóc xe': 'fa-spray-can-sparkles',
    'phanh': 'fa-circle-dot',
    default: 'fa-tag',
};

function getCatIcon(name = '') {
    const key = Object.keys(CAT_ICONS).find((k) => name.toLowerCase().includes(k));
    return CAT_ICONS[key] || CAT_ICONS.default;
}

function CategoryMenu() {
    const [categories, setCategories] = useState([]);

    useEffect(() => {
        categoryService.getProductCategories()
            .then(setCategories)
            .catch((e) => console.error('Lỗi tải ngành hàng:', e));
    }, []);

    if (!categories.length) return null;

    return (
        <section className="my-5" aria-labelledby="cat-heading">
            <div className="section-header">
                <h2 className="section-title h4" id="cat-heading">
                    Ngành hàng
                </h2>
                <Link to="/shop" className="btn btn-sm btn-outline-primary d-none d-md-inline-flex align-items-center gap-1">
                    Xem tất cả <i className="fas fa-arrow-right" aria-hidden="true"></i>
                </Link>
            </div>
            <div className="row g-3">
                {categories.map((cat) => (
                    <div className="col-6 col-md-4 col-lg-3" key={cat.id}>
                        <Link
                            to={`/shop?categoryId=${cat.id}`}
                            className="cat-tile"
                            aria-label={`${cat.name} — ${cat.productCount ?? 0} sản phẩm`}
                        >
                            {cat.imageUrl ? (
                                <img
                                    src={imageUrl(cat.imageUrl)}
                                    alt={cat.name}
                                    onError={onImgError}
                                    className="cat-tile-img"
                                    loading="lazy"
                                    width="52"
                                    height="52"
                                />
                            ) : (
                                <div className="cat-tile-icon" aria-hidden="true">
                                    <i className={`fas ${getCatIcon(cat.name)}`}></i>
                                </div>
                            )}
                            <div className="cat-tile-body">
                                <div className="cat-tile-name">{cat.name}</div>
                                {cat.productCount != null && (
                                    <div className="cat-tile-count">{cat.productCount} sản phẩm</div>
                                )}
                            </div>
                            <i className="fas fa-chevron-right cat-tile-chevron" aria-hidden="true"></i>
                        </Link>
                    </div>
                ))}
            </div>
        </section>
    );
}

export default CategoryMenu;
