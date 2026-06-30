# Impeccable Audit — ThanhVUcms.AutoCare
> Chạy: 2026-06-25 | Skill v3.8.0 | Register: **product**

---

## Audit Health Score

| # | Dimension        | Score | Key Finding                                      |
|---|------------------|-------|--------------------------------------------------|
| 1 | Accessibility    | 2/4   | Slider dots 12px, lang="en" sai ngôn ngữ, thiếu label |
| 2 | Performance      | 2/4   | Không có lazy loading, hero animate background   |
| 3 | Theming          | 2/4   | HeroBanner dùng màu Bootstrap hard-code, không phải token |
| 4 | Responsive       | 3/4   | Ổn trên mobile, touch target slider quá nhỏ     |
| 5 | Anti-Patterns    | 2/4   | Hero gradient generic, footer boilerplate, nav link mất brand color |
| **Total** | | **11/20** | **Acceptable — cần cải thiện đáng kể** |

---

## Anti-Patterns Verdict

**Nhìn chung: không phải AI slop nặng**, nhưng có 3 điểm lộ rõ nguồn gốc template:

1. **Hero Banner gradient dùng màu Bootstrap thuần** (`#0d6efd`, `#198754`, `#fd7e14`) — không phải brand palette `--ac-primary`/`--ac-accent`. Slide "Dầu nhớt" màu blue Bootstrap, slide "Lốp xe" màu Bootstrap green — hoàn toàn không liên quan đến identity Navy + Cam đã thiết kế.
2. **Footer 3 cột boilerplate** — cấu trúc, icon, màu sắc là template Bootstrap thuần, không có gì đặc trưng của AutoCare.
3. **Nav links `text-dark text-decoration-none`** — bỏ qua màu brand, trung tính hoá navigation.

---

## Executive Summary

- **Health: 11/20 — Acceptable**
- Issues: **P0: 1 · P1: 5 · P2: 6 · P3: 4**
- **Top 3 critical**: (1) `lang="en"` sai với app tiếng Việt — screen reader đọc sai; (2) Hero banner không dùng brand tokens; (3) Không có `loading="lazy"` trên ảnh sản phẩm.
- **Recommended next**: `/impeccable colorize` → `/impeccable typeset` → `/impeccable polish`

---

## Detailed Findings

### P0 — Blocking

#### [P0] Ngôn ngữ HTML sai
- **Location**: `public/index.html`, line 2 — `<html lang="en">`
- **Category**: Accessibility
- **Impact**: Screen reader VoiceOver/NVDA đọc toàn bộ tiếng Việt bằng giọng đọc tiếng Anh → nội dung không nghe được
- **WCAG**: 3.1.1 Language of Page (Level A)
- **Fix**: `<html lang="vi">`
- **Command**: `/impeccable harden`

---

### P1 — Major

#### [P1] Ảnh sản phẩm không có lazy loading
- **Location**: `components/ProductCard.js`, `components/CategoryMenu.js`, tất cả `<img>`
- **Category**: Performance
- **Impact**: Tải tất cả ảnh ngay khi vào trang → tăng thời gian load, tốn băng thông di động
- **Fix**: Thêm `loading="lazy"` và `width`/`height` để tránh CLS
- **Command**: `/impeccable optimize`

#### [P1] Search input không có accessible label
- **Location**: `components/Header.js` — `<input type="search" placeholder="Tìm phụ tùng...">`
- **Category**: Accessibility
- **Impact**: Screen reader chỉ đọc placeholder, không phải label ngữ nghĩa
- **WCAG**: 1.3.1 Info and Relationships, 3.3.2 Labels or Instructions (Level A)
- **Fix**: Thêm `<label htmlFor="search-input" className="visually-hidden">Tìm kiếm</label>` và `id` tương ứng, hoặc `aria-label` trên input
- **Command**: `/impeccable harden`

#### [P1] Cart link không có accessible label
- **Location**: `components/Header.js` — `<Link to="/cart"><i className="fas fa-shopping-cart fa-lg"></i>...`
- **Category**: Accessibility
- **Impact**: Icon-only link, screen reader không có nội dung đọc được
- **WCAG**: 1.1.1 Non-text Content, 4.1.2 Name, Role, Value (Level A)
- **Fix**: `<Link to="/cart" aria-label="Giỏ hàng">`
- **Command**: `/impeccable harden`

#### [P1] Hero slider không có nút Pause — vi phạm WCAG 2.2.2
- **Location**: `components/HeroBanner.js` — `setInterval 4000ms` tự động
- **Category**: Accessibility
- **Impact**: Nội dung tự động chuyển > 3 giây mà không thể dừng: vi phạm người dùng vestibular disorder, motion sensitive
- **WCAG**: 2.2.2 Pause, Stop, Hide (Level A)
- **Fix**: Thêm nút pause/play, hoặc `prefers-reduced-motion` media query để dừng auto-slide
- **Command**: `/impeccable harden`

#### [P1] Hero Banner không dùng brand color tokens
- **Location**: `components/HeroBanner.js` — 3 slides dùng màu hard-code Bootstrap
- **Category**: Theming / Anti-Pattern
- **Impact**: Visual identity bị phá vỡ. Slide "Dầu nhớt" là `#0d6efd` (blue Bootstrap), "Lốp xe" `#198754` (green Bootstrap) — không phải Navy brand
- **Fix**: Dùng `var(--ac-primary)`, `var(--ac-ink)`, `var(--ac-accent)` làm màu nền slides. Bỏ 3 gradient màu riêng biệt → thay bằng 1 palette nhất quán với ảnh nền hoặc icon khác biệt slides
- **Command**: `/impeccable colorize`

---

### P2 — Minor

#### [P2] Slider nav dots quá nhỏ (12×12px)
- **Location**: `components/HeroBanner.js` — `style={{ width: 12, height: 12 }}`
- **Category**: Accessibility / Responsive
- **Impact**: Touch target tối thiểu 44×44px. 12px là 27% kích thước yêu cầu — khó bấm trên mobile
- **WCAG**: 2.5.5 Target Size (Level AAA) / 2.5.8 Target Size Minimum (Level AA, WCAG 2.2)
- **Fix**: Tăng touch area bằng padding: `style={{ padding: '16px', width: 12, height: 12 }}` hoặc dùng `min-width: 44px; min-height: 44px` wrapper
- **Command**: `/impeccable adapt`

#### [P2] HeroBanner animate `background` CSS property — tốn kém
- **Location**: `components/HeroBanner.js` — `transition: 'background .6s'`
- **Category**: Performance
- **Impact**: Animating `background` shorthand trigger layout + repaint. Nên dùng `opacity` cross-fade hoặc `background-color` riêng nếu không có image
- **Fix**: Dùng absolute-positioned slides với `opacity` transition thay vì đổi `background` trực tiếp
- **Command**: `/impeccable optimize`

#### [P2] Footer không có brand identity
- **Location**: `components/Footer.js`
- **Category**: Anti-Pattern / Theming
- **Impact**: `bg-dark text-light` là màu Bootstrap thuần. Không dùng `--ac-ink`, thiếu accent color, thiếu tính cách thương hiệu
- **Fix**: Dùng `--ac-ink` làm bg, thêm `--ac-accent` accent line hoặc brand mark, links có hover effect
- **Command**: `/impeccable polish`

#### [P2] Nav links mất màu brand
- **Location**: `components/Header.js` — `className="text-dark text-decoration-none"`
- **Category**: Anti-Pattern
- **Impact**: Navigation links trung tính hoá, không phản ánh brand. Không có hover state rõ ràng
- **Fix**: Dùng `color: var(--ac-text)` + hover `var(--ac-accent)` (đã có trong theme.css cho `a:hover`, nhưng `text-dark` override lại)
- **Command**: `/impeccable colorize`

#### [P2] Meta description vẫn là CRA default
- **Location**: `public/index.html` — `"Web site created using create-react-app"`
- **Category**: Performance (SEO)
- **Impact**: SEO zero, brand nghèo nàn nếu share link
- **Fix**: `<meta name="description" content="AutoCare — Mua phụ tùng ô tô chính hãng, đặt lịch bảo dưỡng online. Giao hàng toàn quốc.">`
- **Command**: `/impeccable harden`

#### [P2] Price filter inputs trong Shop không có label
- **Location**: `pages/Shop/index.js` — `<input placeholder="Từ">`, `<input placeholder="Đến">`
- **Category**: Accessibility
- **WCAG**: 3.3.2 Labels or Instructions (Level A)
- **Fix**: `<label className="visually-hidden" htmlFor="price-min">Giá từ</label>` + tương ứng id
- **Command**: `/impeccable harden`

---

### P3 — Polish

#### [P3] `theme-color` meta là `#000000`
- **Location**: `public/index.html` — `<meta name="theme-color" content="#000000">`
- **Fix**: `content="#13294B"` (brand navy)

#### [P3] ProductCard thiếu `width`/`height` trên `<img>` — CLS
- **Location**: `components/ProductCard.js` — `style={{ height: 180 }}` nhưng không có `width`
- **Fix**: Thêm `width="100%"` hoặc dùng aspect-ratio container để tránh layout shift

#### [P3] CategoryMenu hình ảnh thiếu `loading="lazy"`
- **Location**: `components/CategoryMenu.js`
- **Fix**: `<img loading="lazy" ...>`

#### [P3] `index.css` còn màu cũ `#0d6efd` hardcode
- **Location**: `src/index.css` — `.category-circle { ... border-color: #0d6efd !important }`
- **Fix**: Dùng `var(--ac-accent)` hoặc `var(--ac-primary)`

---

## Patterns & Systemic Issues

1. **Token inconsistency**: `theme.css` có đầy đủ tokens nhưng `index.css` và một số component vẫn dùng hex Bootstrap thuần. Cần một lần tổng soát.
2. **Bootstrap override war**: Nhiều chỗ dùng `!important` để override Bootstrap. Cân nhắc load order hoặc dùng `data-bs-theme` để quản lý tốt hơn.
3. **Brand color chưa nhất quán ở điểm nhấn lớn**: Hero (P1), Footer (P2), Nav links (P2) — cả 3 surface được nhìn nhiều nhất đều không dùng brand tokens.

---

## Recommended Next Steps

```
/impeccable colorize    # Fix hero banner + nav + footer về brand palette
/impeccable harden      # Fix a11y: lang, labels, aria, slider pause
/impeccable optimize    # Lazy loading, hero transition performance
/impeccable typeset     # Review font stack (Segoe UI fallback không tối ưu trên Android)
/impeccable polish      # Final pass trước khi demo/nộp
```
