import React, { useState, useEffect } from 'react';
import postService from '../../services/postService';
import categoryService from '../../services/categoryService';
import PostCard from '../../components/PostCard';

function Blog() {
    const [posts, setPosts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [activeCategory, setActiveCategory] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        categoryService.getBlogCategories().then(setCategories).catch(console.error);
    }, []);

    // Gọi lại API mỗi khi đổi danh mục (Backend lọc bằng LINQ)
    useEffect(() => {
        setLoading(true);
        const filters = activeCategory ? { categoryId: activeCategory } : {};
        postService.getAll(filters)
            .then(setPosts)
            .catch((e) => console.error('Lỗi tải bài viết:', e))
            .finally(() => setLoading(false));
    }, [activeCategory]);

    return (
        <div className="container py-4">
            <div className="text-center my-3">
                <h3 className="fw-bold">Cẩm nang chăm sóc xe</h3>
                <p className="text-muted">Mẹo bảo dưỡng, đánh giá phụ tùng và kinh nghiệm cho dân chạy xe dịch vụ</p>
            </div>

            <div className="row mt-4">
                {/* Sidebar danh mục */}
                <aside className="col-lg-3 mb-4">
                    <div className="card border-0 shadow-sm">
                        <div className="card-body">
                            <h6 className="fw-bold">Chủ đề</h6>
                            <div className="list-group list-group-flush">
                                <button className={`list-group-item list-group-item-action border-0 px-2 ${!activeCategory ? 'fw-bold text-primary' : ''}`}
                                    onClick={() => setActiveCategory(null)}>Tất cả bài viết</button>
                                {categories.map((c) => (
                                    <button key={c.id}
                                        className={`list-group-item list-group-item-action border-0 px-2 ${activeCategory === c.id ? 'fw-bold text-primary' : ''}`}
                                        onClick={() => setActiveCategory(c.id)}>{c.name}</button>
                                ))}
                            </div>
                        </div>
                    </div>
                </aside>

                {/* Lưới bài viết */}
                <main className="col-lg-9">
                    {loading ? (
                        <div className="text-center py-5"><div className="spinner-border text-primary"></div></div>
                    ) : posts.length === 0 ? (
                        <div className="text-center py-5 bg-white rounded border">
                            <i className="fas fa-folder-open fa-2x text-muted mb-2"></i>
                            <p className="text-muted m-0">Chủ đề này chưa có bài viết nào.</p>
                        </div>
                    ) : (
                        <div className="row g-4">
                            {posts.map((p) => (
                                <div className="col-md-6" key={p.id}><PostCard post={p} /></div>
                            ))}
                        </div>
                    )}
                </main>
            </div>
        </div>
    );
}

export default Blog;
