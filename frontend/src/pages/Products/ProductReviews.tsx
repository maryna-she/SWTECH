import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/useAuth';
import type { ProductText } from './products.en';
import { createReview, deleteReview, updateReview, type Review } from '../../services/reviewService';

interface ProductReviewsProps {
  productId: string;
  text: ProductText;
  reviews: Review[];
  onReviewsChange: (reviews: Review[]) => void;
}

const errorStatus = (error: unknown): number | undefined =>
  (error as { response?: { status?: number } })?.response?.status;

const StarPicker = ({ value, onChange }: { value: number; onChange: (n: number) => void }) => {
  const [hovered, setHovered] = useState(0);
  const display = hovered || value;
  return (
    <div className="rv-star-picker" role="group">
      {[1, 2, 3, 4, 5].map((n) => (
        <button key={n} type="button" className={`rv-star-btn${display >= n ? ' is-on' : ''}`}
          onClick={() => onChange(n)} onMouseEnter={() => setHovered(n)} onMouseLeave={() => setHovered(0)}
          aria-label={`${n} star${n > 1 ? 's' : ''}`}>★</button>
      ))}
    </div>
  );
};

const RatingBar = ({ label, count, max, active, onClick }: { label: string; count: number; max: number; active: boolean; onClick: () => void }) => (
  <button type="button" className={`rv-bar-row${active ? ' is-active' : ''}`} onClick={onClick}>
    <span className="rv-bar-label">{label} ★</span>
    <div className="rv-bar-track"><div className="rv-bar-fill" style={{ width: max > 0 ? `${(count / max) * 100}%` : '0%' }} /></div>
    <span className="rv-bar-count">{count}</span>
  </button>
);

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });

const formatAuthor = (fullName: string): string => {
  const parts = fullName.trim().split(/\s+/);
  return parts.length > 1 ? `${parts[0]} ${parts[parts.length - 1][0]}.` : parts[0];
};

const ReviewForm = ({
  text, rating, setRating, reviewTitle, setReviewTitle,
  reviewText, setReviewText, photos, setPhotos,
  onSubmit, submitLabel, fileInputRef, handlePhotos, submitting, error,
}: {
  text: ProductText; rating: number; setRating: (n: number) => void;
  reviewTitle: string; setReviewTitle: (s: string) => void;
  reviewText: string; setReviewText: (s: string) => void;
  photos: string[]; setPhotos: (fn: (p: string[]) => string[]) => void;
  onSubmit: (e: React.FormEvent) => void; submitLabel: string;
  fileInputRef: React.RefObject<HTMLInputElement | null>;
  handlePhotos: (f: FileList | null) => void;
  submitting: boolean; error: string | null;
}) => (
  <form className="rv-form" onSubmit={onSubmit} noValidate>
    <div className="rv-form__field">
      <label className="rv-form__label">{text.reviewRatingLabel} <span className="rv-required">*</span></label>
      <StarPicker value={rating} onChange={setRating} />
    </div>
    <div className="rv-form__field">
      <label className="rv-form__label" htmlFor="rv-title">{text.reviewTitleLabel}</label>
      <input id="rv-title" type="text" className="rv-form__underline"
        placeholder={text.reviewTitlePlaceholder} value={reviewTitle}
        onChange={(e) => setReviewTitle(e.target.value)} maxLength={120} />
    </div>
    <div className="rv-form__field">
      <label className="rv-form__label" htmlFor="rv-text">{text.reviewTextLabel} <span className="rv-required">*</span></label>
      <textarea id="rv-text" className="rv-form__textarea" placeholder={text.reviewTextPlaceholder}
        value={reviewText} onChange={(e) => setReviewText(e.target.value)} rows={4} maxLength={600} required />
    </div>
    <div className="rv-form__field">
      <label className="rv-form__label">
        {text.reviewPhotosLabel} <span className="rv-photos-hint">({text.reviewPhotosHint})</span>
      </label>
      <div className="rv-photos-wrap">
        {photos.map((src, i) => (
          <div key={i} className="rv-photo-thumb">
            <img src={src} alt="" />
            <button type="button" className="rv-photo-remove"
              onClick={() => setPhotos((p) => p.filter((_, j) => j !== i))} aria-label="Remove photo">✕</button>
          </div>
        ))}
        {photos.length < 5 && (
          <button type="button" className="rv-photo-add" onClick={() => fileInputRef.current?.click()}>
            <span>+</span>
          </button>
        )}
      </div>
      <input ref={fileInputRef} type="file" accept="image/*" multiple className="rv-file-hidden"
        onChange={(e) => handlePhotos(e.target.files)} />
    </div>
    {error && <p className="rv-form__error" aria-live="polite">{error}</p>}
    <button type="submit" className="rv-form__submit" disabled={!rating || !reviewText.trim() || submitting}>
      {submitLabel}
    </button>
  </form>
);

const ProductReviews = ({ productId, text, reviews, onReviewsChange }: ProductReviewsProps) => {
  const { user, isAuthenticated } = useAuth();

  const [page, setPage] = useState(1);
  const [filterRating, setFilterRating] = useState<number | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [editingReview, setEditingReview] = useState<Review | null>(null);
  const [lightboxSrc, setLightboxSrc] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<string | null>(null);
  const [menuOpenId, setMenuOpenId] = useState<string | null>(null);

  const [rating, setRating] = useState(0);
  const [reviewTitle, setReviewTitle] = useState('');
  const [reviewText, setReviewText] = useState('');
  const [photos, setPhotos] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [editRating, setEditRating] = useState(0);
  const [editTitle, setEditTitle] = useState('');
  const [editText, setEditText] = useState('');
  const [editPhotos, setEditPhotos] = useState<string[]>([]);
  const editFileRef = useRef<HTMLInputElement>(null);

  const PER_PAGE = 3;

  const avg = reviews.length
    ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1)
    : '—';

  const dist = [5, 4, 3, 2, 1].map((star) => ({
    star,
    count: reviews.filter((r) => r.rating === star).length,
  }));

  const sorted = [...reviews].reverse();
  const filtered = filterRating !== null ? sorted.filter((r) => r.rating === filterRating) : sorted;
  const totalPages = Math.ceil(filtered.length / PER_PAGE);
  const visibleReviews = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  const handleFilterRating = (star: number) => {
    setFilterRating((prev) => (prev === star ? null : star));
    setPage(1);
  };

  const handlePhotos = (files: FileList | null, setter: React.Dispatch<React.SetStateAction<string[]>>, current: string[]) => {
    if (!files) return;
    const toRead = Array.from(files).slice(0, 5 - current.length);
    toRead.forEach((file) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const result = e.target?.result as string;
        setter((prev) => prev.length < 5 ? [...prev, result] : prev);
      };
      reader.readAsDataURL(file);
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rating || !reviewText.trim() || !user?.id || submitting) return;
    setSubmitting(true);
    setFormError(null);
    try {
      const newReview = await createReview({
        userId: user.id,
        productId,
        authorName: formatAuthor(user.name || 'Anonymous'),
        rating,
        title: reviewTitle.trim() || undefined,
        text: reviewText.trim(),
        photos: photos.length > 0 ? photos : undefined,
      });
      onReviewsChange([...reviews, newReview]);
      setRating(0); setReviewTitle(''); setReviewText(''); setPhotos([]);
      setFormOpen(false); setSubmitted(true); setPage(1);
      setTimeout(() => setSubmitted(false), 4000);
    } catch (error) {
      setFormError(errorStatus(error) === 409 ? text.reviewDuplicate : text.reviewError);
    } finally {
      setSubmitting(false);
    }
  };

  const openEdit = (r: Review) => {
    setFormError(null);
    setEditingReview(r);
    setEditRating(r.rating);
    setEditTitle(r.title ?? '');
    setEditText(r.text);
    setEditPhotos(r.photos ?? []);
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingReview || !editRating || !editText.trim() || submitting) return;
    setSubmitting(true);
    setFormError(null);
    try {
      const updated = await updateReview(editingReview.id, {
        rating: editRating,
        title: editTitle.trim() || undefined,
        text: editText.trim(),
        photos: editPhotos.length > 0 ? editPhotos : undefined,
      });
      onReviewsChange(reviews.map((r) => (r.id === editingReview.id ? updated : r)));
      setEditingReview(null);
    } catch {
      setFormError(text.reviewError);
    } finally {
      setSubmitting(false);
    }
  };

  const confirmDelete = async (reviewId: string) => {
    try {
      await deleteReview(reviewId);
      onReviewsChange(reviews.filter((r) => r.id !== reviewId));
    } catch {
      /* keep the review in the list if the delete failed */
    }
    setPendingDelete(null);
  };

  const isOwn = (r: Review) => Boolean(user?.id && r.userId === user.id);
  const hasOwnReview = reviews.some(isOwn);

  return (
    <section id="reviews" className="rv-section" aria-labelledby="reviews-heading">

      <div className="rv-header">
        <div className="rv-header__left">
          <h2 id="reviews-heading" className="rv-title">{text.reviewsTitle}</h2>
        </div>
        {isAuthenticated && !hasOwnReview && !formOpen && !submitted && (
          <button
            type="button"
            className="rv-write-btn"
            onClick={() => { setFormError(null); setFormOpen(true); }}
          >
            {text.writeReviewTitle}
          </button>
        )}
        {isAuthenticated && hasOwnReview && (
          <p className="rv-login-hint">{text.reviewAlreadyReviewed}</p>
        )}
        {!isAuthenticated && (
          <p className="rv-login-hint"><Link to="/login">{text.reviewLoginPrompt}</Link></p>
        )}
      </div>

      {submitted && <div className="rv-thanks" role="status">{text.reviewThanks}</div>}

      {reviews.length === 0 ? (
        <p className="rv-empty">{text.reviewsEmpty}</p>
      ) : (
        <div className="rv-layout">

          {/* ── Left: summary ── */}
          <div className="rv-sidebar">
            <div className="rv-avg">
              <span className="rv-avg__num">{avg}</span>
              <span className="rv-avg__stars">
                <span className="rv-avg__stars-bg">★★★★★</span>
                <span className="rv-avg__stars-fill" style={{ width: `${(parseFloat(avg) / 5) * 100}%` }}>★★★★★</span>
              </span>
              <span className="rv-avg__label">{text.reviewsCount(reviews.length)}</span>
            </div>
            <div className="rv-bars">
              {dist.map(({ star, count }) => (
                <RatingBar key={star} label={String(star)} count={count} max={reviews.length}
                  active={filterRating === star} onClick={() => handleFilterRating(star)} />
              ))}
            </div>
            {filterRating !== null && (
              <button type="button" className="rv-clear-filter" onClick={() => { setFilterRating(null); setPage(1); }}>
                ✕ Show all
              </button>
            )}
          </div>

          {/* ── Right: reviews ── */}
          <div className="rv-main">
            <ul className="rv-list">
              {visibleReviews.map((r) => (
                <li key={r.id} className="rv-card">
                  <div className="rv-card__top">
                    <div className="rv-card__avatar">
                      {r.authorAvatar ? (
                        <img src={r.authorAvatar} alt="" className="rv-card__avatar-img" />
                      ) : (
                        r.author.charAt(0).toUpperCase()
                      )}
                    </div>
                    <div className="rv-card__meta">
                      <span className="rv-card__author">{r.author}</span>
                      <span className="rv-card__date">{formatDate(r.date)}</span>
                    </div>
                    <div className="rv-card__stars">{'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}</div>
                    <div className="rv-card__menu-wrap" style={{ visibility: isOwn(r) ? 'visible' : 'hidden' }}>
                      <button
                        type="button"
                        className="rv-card__menu-btn"
                        aria-label="Review options"
                        aria-expanded={menuOpenId === r.id}
                        onClick={() => setMenuOpenId(menuOpenId === r.id ? null : r.id)}
                      >
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                          <circle cx="12" cy="5" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="12" cy="19" r="2"/>
                        </svg>
                      </button>
                      {menuOpenId === r.id && (
                        <>
                          <div className="rv-card__menu-backdrop" onClick={() => setMenuOpenId(null)} />
                          <div className="rv-card__menu">
                            <button type="button" className="rv-card__menu-item" onClick={() => { openEdit(r); setMenuOpenId(null); }}>{text.reviewEdit}</button>
                            <button type="button" className="rv-card__menu-item rv-card__menu-item--delete" onClick={() => { setPendingDelete(r.id); setMenuOpenId(null); }}>{text.reviewDelete}</button>
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                  {r.title && <p className="rv-card__title">{r.title}</p>}
                  <p className="rv-card__text">{r.text}</p>
                  {r.photos && r.photos.length > 0 && (
                    <div className="rv-card__photos">
                      {r.photos.map((src, i) => (
                        <img key={i} src={src} alt="" className="rv-card__photo"
                          onClick={() => setLightboxSrc(src)} role="button" tabIndex={0}
                          onKeyDown={(e) => e.key === 'Enter' && setLightboxSrc(src)} />
                      ))}
                    </div>
                  )}
                  {pendingDelete === r.id && (
                    <div className="rv-card__confirm">
                      <span className="rv-card__confirm-text">{text.reviewDeleteConfirm}</span>
                      <button type="button" className="rv-card__confirm-btn" onClick={() => setPendingDelete(null)}>{text.reviewDeleteCancel}</button>
                      <button type="button" className="rv-card__confirm-btn rv-card__confirm-btn--delete" onClick={() => confirmDelete(r.id)}>{text.reviewDelete}</button>
                    </div>
                  )}
                </li>
              ))}
            </ul>

            {totalPages > 1 && (
              <div className="rv-pagination">
                <button className="rv-page-btn rv-page-arrow" onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1} aria-label="Previous page">‹</button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
                  <button key={n} className={`rv-page-btn${n === page ? ' is-active' : ''}`} onClick={() => setPage(n)} aria-current={n === page ? 'page' : undefined}>{n}</button>
                ))}
                <button className="rv-page-btn rv-page-arrow" onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page === totalPages} aria-label="Next page">›</button>
              </div>
            )}
          </div>

        </div>
      )}

      {/* ── New review modal ── */}
      {formOpen && (
        <div className="rv-modal-backdrop" onClick={() => { setFormOpen(false); setFormError(null); }}>
          <div className="rv-modal" role="dialog" aria-modal="true" aria-labelledby="rv-modal-title" onClick={(e) => e.stopPropagation()}>
            <div className="rv-modal__header">
              <h3 id="rv-modal-title" className="rv-modal__title">{text.writeReviewTitle}</h3>
              <button type="button" className="rv-modal__close" onClick={() => { setFormOpen(false); setFormError(null); }} aria-label="Close">✕</button>
            </div>
            <ReviewForm text={text} rating={rating} setRating={setRating}
              reviewTitle={reviewTitle} setReviewTitle={setReviewTitle}
              reviewText={reviewText} setReviewText={setReviewText}
              photos={photos} setPhotos={setPhotos}
              onSubmit={handleSubmit} submitLabel={text.reviewSubmit}
              fileInputRef={fileInputRef}
              handlePhotos={(f) => handlePhotos(f, setPhotos, photos)}
              submitting={submitting} error={formError} />
          </div>
        </div>
      )}

      {/* ── Edit review modal ── */}
      {editingReview && (
        <div className="rv-modal-backdrop" onClick={() => { setEditingReview(null); setFormError(null); }}>
          <div className="rv-modal" role="dialog" aria-modal="true" aria-labelledby="rv-edit-title" onClick={(e) => e.stopPropagation()}>
            <div className="rv-modal__header">
              <h3 id="rv-edit-title" className="rv-modal__title">{text.reviewEdit}</h3>
              <button type="button" className="rv-modal__close" onClick={() => { setEditingReview(null); setFormError(null); }} aria-label="Close">✕</button>
            </div>
            <ReviewForm text={text} rating={editRating} setRating={setEditRating}
              reviewTitle={editTitle} setReviewTitle={setEditTitle}
              reviewText={editText} setReviewText={setEditText}
              photos={editPhotos} setPhotos={setEditPhotos}
              onSubmit={handleEditSubmit} submitLabel={text.reviewSaveEdit}
              fileInputRef={editFileRef}
              handlePhotos={(f) => handlePhotos(f, setEditPhotos, editPhotos)}
              submitting={submitting} error={formError} />
          </div>
        </div>
      )}

      {/* ── Lightbox ── */}
      {lightboxSrc && (
        <div className="rv-lightbox" onClick={() => setLightboxSrc(null)}>
          <button type="button" className="rv-lightbox__close" onClick={() => setLightboxSrc(null)} aria-label="Close">✕</button>
          <img src={lightboxSrc} alt="" className="rv-lightbox__img" onClick={(e) => e.stopPropagation()} />
        </div>
      )}

    </section>
  );
};

export default ProductReviews;
