import React from 'react';
import { Link } from 'react-router-dom';
import { imageUrl, onImgError } from '../utils/imageUrl';

function PostCard({ post }) {
    return (
        <div className="card h-100 shadow-sm border-0">
            <Link to={`/blog/${post.id}`}>
                <img src={imageUrl(post.imageUrl)} className="card-img-top" alt={post.title}
                    onError={onImgError} loading="lazy" width="400" height="170"
                    style={{ height: 170, objectFit: 'cover' }} />
            </Link>
            <div className="card-body d-flex flex-column">
                {post.categoryName && <span className="badge bg-secondary mb-2 align-self-start">{post.categoryName}</span>}
                <Link to={`/blog/${post.id}`} className="text-decoration-none text-dark">
                    <h6 className="fw-bold">{post.title}</h6>
                </Link>
                <p className="text-muted small flex-grow-1">{post.summary}</p>
                <div className="d-flex justify-content-between align-items-center">
                    <small className="text-muted">{post.createdDate ? new Date(post.createdDate).toLocaleDateString('vi-VN') : ''}</small>
                    <Link to={`/blog/${post.id}`} className="btn btn-sm btn-outline-primary">Đọc bài</Link>
                </div>
            </div>
        </div>
    );
}

export default PostCard;
