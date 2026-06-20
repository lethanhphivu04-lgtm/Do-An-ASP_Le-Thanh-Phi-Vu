import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import postService from '../../services/postService';
import { imageUrl, onImgError } from '../../utils/imageUrl';

function BlogDetail() {
    const { id } = useParams();
    const [post, setPost] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        setLoading(true);
        postService.getById(id)
            .then(setPost)
            .catch((e) => { console.error(e); setPost(null); })
            .finally(() => setLoading(false));
    }, [id]);

    if (loading) return <div className="container py-5 text-center"><div className="spinner-border text-primary"></div></div>;

    if (!post) return (
        <div className="container py-5 text-center">
            <h5 className="text-danger">Bài viết không tồn tại</h5>
            <Link to="/blog" className="btn btn-primary mt-3">Về trang tin tức</Link>
        </div>
    );

    return (
        <div className="container py-4">
            <nav aria-label="breadcrumb">
                <ol className="breadcrumb small">
                    <li className="breadcrumb-item"><Link to="/">Trang chủ</Link></li>
                    <li className="breadcrumb-item"><Link to="/blog">Tin tức</Link></li>
                    <li className="breadcrumb-item active">{post.title}</li>
                </ol>
            </nav>

            <div className="row justify-content-center">
                <article className="col-lg-9 bg-white p-4 p-md-5 rounded shadow-sm">
                    <h1 className="fw-bold mb-3" style={{ fontSize: 30 }}>{post.title}</h1>
                    <div className="text-muted small border-bottom pb-3 mb-4">
                        <i className="far fa-calendar-alt me-1"></i>
                        {post.createdDate ? new Date(post.createdDate).toLocaleDateString('vi-VN') : 'Mới cập nhật'}
                        <span className="mx-2">·</span>
                        <i className="far fa-user me-1"></i> Biên tập viên AutoCare
                        {post.categoryName && <span className="badge bg-secondary ms-2">{post.categoryName}</span>}
                    </div>

                    {post.imageUrl && (
                        <img src={imageUrl(post.imageUrl)} alt={post.title} onError={onImgError} className="img-fluid rounded mb-4" />
                    )}

                    {post.summary && (
                        <p className="lead fst-italic text-secondary border-start border-primary border-3 ps-3">{post.summary}</p>
                    )}

                    {/* Render nội dung HTML từ CKEditor (đậm/nghiêng/ảnh giữa bài) */}
                    <div className="blog-content" dangerouslySetInnerHTML={{ __html: post.content }} />

                    <div className="border-top mt-5 pt-3">
                        <Link to="/blog" className="btn btn-light border"><i className="fas fa-chevron-left me-1"></i> Quay lại tin tức</Link>
                    </div>
                </article>
            </div>
        </div>
    );
}

export default BlogDetail;
