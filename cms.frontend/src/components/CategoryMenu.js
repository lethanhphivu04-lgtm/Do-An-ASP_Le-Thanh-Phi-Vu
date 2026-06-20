import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import categoryService from '../services/categoryService';
import { imageUrl, onImgError } from '../utils/imageUrl';

// Tầng danh mục ngành hàng dạng khối tròn có ảnh đại diện
function CategoryMenu() {
    const [categories, setCategories] = useState([]);

    useEffect(() => {
        categoryService.getProductCategories()
            .then(setCategories)
            .catch((e) => console.error('Lỗi tải ngành hàng:', e));
    }, []);

    return (
        <section className="my-5">
            <h4 className="fw-bold text-center mb-4">Ngành hàng</h4>
            <div className="row justify-content-center g-4">
                {categories.map((cat) => (
                    <div className="col-6 col-md-3 text-center" key={cat.id}>
                        <Link to={`/shop?categoryId=${cat.id}`} className="text-decoration-none text-dark">
                            <div className="category-circle mx-auto mb-2"
                                style={{ width: 110, height: 110, borderRadius: '50%', overflow: 'hidden', border: '3px solid #e9ecef' }}>
                                <img src={imageUrl(cat.imageUrl)} alt={cat.name} onError={onImgError}
                                    style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                            </div>
                            <div className="fw-semibold">{cat.name}</div>
                            <small className="text-muted">{cat.productCount} sản phẩm</small>
                        </Link>
                    </div>
                ))}
            </div>
        </section>
    );
}

export default CategoryMenu;
