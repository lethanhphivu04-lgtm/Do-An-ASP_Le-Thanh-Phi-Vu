import React, { useState, useEffect } from 'react';
import HeroBanner from '../../components/HeroBanner';
import CategoryMenu from '../../components/CategoryMenu';
import ProductCard from '../../components/ProductCard';
import productService from '../../services/productService';

// Lưới hiển thị một nhóm sản phẩm (dùng lại cho "Mới" và "Bán chạy")
function ProductSection({ title, icon, loader }) {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loader()
            .then((data) => setProducts(data))
            .catch((e) => console.error(`Lỗi tải ${title}:`, e))
            .finally(() => setLoading(false));
    }, [loader, title]);

    return (
        <section className="my-5">
            <h4 className="fw-bold mb-4"><i className={`fas ${icon} text-primary me-2`}></i>{title}</h4>
            {loading ? (
                <div className="text-center py-4"><div className="spinner-border text-primary"></div></div>
            ) : (
                <div className="row g-4">
                    {products.map((p) => (
                        <div className="col-6 col-md-4 col-lg-4" key={p.id}><ProductCard product={p} /></div>
                    ))}
                </div>
            )}
        </section>
    );
}

function Home() {
    return (
        <div className="container py-4">
            <HeroBanner />
            <CategoryMenu />
            <ProductSection title="Sản phẩm mới" icon="fa-star" loader={productService.getNew} />
            <ProductSection title="Sản phẩm bán chạy" icon="fa-fire" loader={productService.getHot} />
        </div>
    );
}

export default Home;
