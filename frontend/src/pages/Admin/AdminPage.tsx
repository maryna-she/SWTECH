import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/useAuth';
import useLanguage from '../../context/useLanguage';
import HomeHeader from '../Home/HomeHeader';
import { homeDe } from '../Home/home.de';
import { homeEn } from '../Home/home.en';
import type { ProductCategory } from '../Products/products';
import {
  getAdminProducts,
  createProduct,
  updateProduct,
  updateStock,
  deleteProduct,
  type AdminProduct,
  type ProductInput,
} from '../../services/productService';
import { adminDe } from './admin.de';
import { adminEn } from './admin.en';
import './AdminPage.css';

type Feedback = { type: 'ok' | 'err'; text: string } | null;

const ALL_CATEGORIES: ProductCategory[] = ['hiking', 'camping', 'surfing', 'clothing', 'footwear'];

const linesToArray = (text: string): string[] =>
  text
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line.length > 0);

const AdminPage = () => {
  const { language, changeLanguage } = useLanguage();
  const { user, isAuthenticated } = useAuth();

  const headerText = language === 'de' ? homeDe : homeEn;
  const text = language === 'de' ? adminDe : adminEn;

  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [loadState, setLoadState] = useState<'loading' | 'ready' | 'error'>('loading');

  const [editingId, setEditingId] = useState<string | null>(null);
  const [nameEn, setNameEn] = useState('');
  const [nameDe, setNameDe] = useState('');
  const [descEn, setDescEn] = useState('');
  const [descDe, setDescDe] = useState('');
  const [price, setPrice] = useState('');
  const [stock, setStock] = useState('');
  const [categories, setCategories] = useState<string[]>([]);
  const [imagesText, setImagesText] = useState('');
  const [specsEnText, setSpecsEnText] = useState('');
  const [specsDeText, setSpecsDeText] = useState('');
  const [saving, setSaving] = useState(false);
  const [formMsg, setFormMsg] = useState<Feedback>(null);

  const [stockDrafts, setStockDrafts] = useState<Record<string, string>>({});
  const [stockSavingId, setStockSavingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [tableMsg, setTableMsg] = useState<Feedback>(null);

  const loadProducts = () => {
    setLoadState('loading');
    getAdminProducts()
      .then((data) => {
        setProducts(data);
        setStockDrafts(Object.fromEntries(data.map((p) => [p.id, String(p.stockQuantity)])));
        setLoadState('ready');
      })
      .catch(() => setLoadState('error'));
  };

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0 });
    loadProducts();
  }, []);

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  if (user?.role !== 'ADMIN') {
    return <Navigate to="/" replace />;
  }

  const resetForm = () => {
    setEditingId(null);
    setNameEn('');
    setNameDe('');
    setDescEn('');
    setDescDe('');
    setPrice('');
    setStock('');
    setCategories([]);
    setImagesText('');
    setSpecsEnText('');
    setSpecsDeText('');
    setFormMsg(null);
  };

  const startEdit = (product: AdminProduct) => {
    setEditingId(product.id);
    setNameEn(product.name);
    setNameDe(product.nameDe ?? '');
    setDescEn(product.description ?? '');
    setDescDe(product.descriptionDe ?? '');
    setPrice(String(product.price));
    setStock(String(product.stockQuantity));
    setCategories(product.categories ?? []);
    setImagesText((product.imageUrls ?? []).join('\n'));
    setSpecsEnText((product.detailsEn ?? []).join('\n'));
    setSpecsDeText((product.detailsDe ?? []).join('\n'));
    setFormMsg(null);
    window.scrollTo({ top: 0, left: 0, behavior: 'smooth' });
  };

  const toggleCategory = (category: string) => {
    setCategories((prev) =>
      prev.includes(category) ? prev.filter((c) => c !== category) : [...prev, category],
    );
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();

    const priceValue = Number(price);
    const stockValue = Number(stock);
    if (
      !nameEn.trim() ||
      !Number.isFinite(priceValue) ||
      priceValue <= 0 ||
      !Number.isInteger(stockValue) ||
      stockValue < 0
    ) {
      setFormMsg({ type: 'err', text: text.validationError });
      return;
    }

    const input: ProductInput = {
      name: nameEn.trim(),
      nameDe: nameDe.trim(),
      description: descEn.trim(),
      descriptionDe: descDe.trim(),
      price: priceValue,
      stockQuantity: stockValue,
      categories,
      imageUrls: linesToArray(imagesText),
      detailsEn: linesToArray(specsEnText),
      detailsDe: linesToArray(specsDeText),
    };

    setSaving(true);
    setFormMsg(null);
    try {
      if (editingId) {
        await updateProduct(editingId, input);
      } else {
        await createProduct(input);
      }
      resetForm();
      loadProducts();
    } catch {
      setFormMsg({ type: 'err', text: text.saveError });
    } finally {
      setSaving(false);
    }
  };

  const handleStockSave = async (id: string) => {
    const value = Number(stockDrafts[id]);
    if (!Number.isInteger(value) || value < 0) {
      return;
    }
    setStockSavingId(id);
    try {
      const updated = await updateStock(id, value);
      setProducts((prev) => prev.map((p) => (p.id === id ? updated : p)));
    } catch {
      /* keep the draft so the admin can retry */
    } finally {
      setStockSavingId(null);
    }
  };

  const handleDelete = async (product: AdminProduct) => {
    if (!window.confirm(text.confirmDelete(product.name))) {
      return;
    }
    setDeletingId(product.id);
    setTableMsg(null);
    try {
      await deleteProduct(product.id);
      if (editingId === product.id) resetForm();
      loadProducts();
    } catch (err) {
      const status = (err as { response?: { status?: number } })?.response?.status;
      setTableMsg({ type: 'err', text: status === 409 ? text.deleteInUseError : text.deleteError });
    } finally {
      setDeletingId(null);
    }
  };

  const formatPrice = (value: number) =>
    new Intl.NumberFormat(language === 'de' ? 'de-DE' : 'en-US', {
      style: 'currency',
      currency: 'EUR',
    }).format(value);

  return (
    <main className="home-shell admin-shell">
      <HomeHeader text={headerText} language={language} onLanguageChange={changeLanguage} />

      <section className="admin-page">
        <div className="admin-page__header">
          <p className="home-kicker">{text.kicker}</p>
          <h1>{text.title}</h1>
          <p>{text.intro}</p>
        </div>

        {/* Create / edit form */}
        <form className="admin-form" onSubmit={handleSubmit}>
          <h2>{editingId ? text.editProduct : text.newProduct}</h2>
          <div className="admin-form__grid">
            <label className="admin-field">
              <span>{text.nameEnLabel}</span>
              <input type="text" value={nameEn} onChange={(e) => setNameEn(e.target.value)} />
            </label>
            <label className="admin-field">
              <span>{text.nameDeLabel}</span>
              <input type="text" value={nameDe} onChange={(e) => setNameDe(e.target.value)} />
            </label>

            <label className="admin-field admin-field--wide">
              <span>{text.descriptionEnLabel}</span>
              <textarea rows={3} value={descEn} onChange={(e) => setDescEn(e.target.value)} />
            </label>
            <label className="admin-field admin-field--wide">
              <span>{text.descriptionDeLabel}</span>
              <textarea rows={3} value={descDe} onChange={(e) => setDescDe(e.target.value)} />
            </label>

            <label className="admin-field">
              <span>{text.priceLabel}</span>
              <input type="number" min="0" step="0.01" value={price} onChange={(e) => setPrice(e.target.value)} />
            </label>
            <label className="admin-field">
              <span>{text.stockLabel}</span>
              <input type="number" min="0" step="1" value={stock} onChange={(e) => setStock(e.target.value)} />
            </label>

            <div className="admin-field admin-field--wide">
              <span>{text.categoriesLabel}</span>
              <div className="admin-categories">
                {ALL_CATEGORIES.map((category) => (
                  <label key={category} className="admin-check">
                    <input
                      type="checkbox"
                      checked={categories.includes(category)}
                      onChange={() => toggleCategory(category)}
                    />
                    {text.categoryNames[category]}
                  </label>
                ))}
              </div>
            </div>

            <label className="admin-field admin-field--wide">
              <span>{text.imagesLabel}</span>
              <textarea
                rows={3}
                value={imagesText}
                onChange={(e) => setImagesText(e.target.value)}
                placeholder="https://…"
              />
              <small className="admin-hint">{text.imagesHint}</small>
            </label>

            <label className="admin-field">
              <span>{text.specsEnLabel}</span>
              <textarea rows={4} value={specsEnText} onChange={(e) => setSpecsEnText(e.target.value)} />
              <small className="admin-hint">{text.specsHint}</small>
            </label>
            <label className="admin-field">
              <span>{text.specsDeLabel}</span>
              <textarea rows={4} value={specsDeText} onChange={(e) => setSpecsDeText(e.target.value)} />
              <small className="admin-hint">{text.specsHint}</small>
            </label>
          </div>

          {formMsg && <p className={`admin-msg admin-msg--${formMsg.type}`}>{formMsg.text}</p>}
          <div className="admin-form__actions">
            {editingId && (
              <button type="button" className="admin-btn" onClick={resetForm} disabled={saving}>
                {text.cancel}
              </button>
            )}
            <button type="submit" className="admin-btn admin-btn--primary" disabled={saving}>
              {saving ? text.saving : editingId ? text.save : text.create}
            </button>
          </div>
        </form>

        {/* Product list */}
        {loadState === 'loading' && <p className="admin-empty">{text.loading}</p>}
        {loadState === 'error' && <p className="admin-empty admin-empty--error">{text.loadError}</p>}
        {loadState === 'ready' && products.length === 0 && <p className="admin-empty">{text.empty}</p>}

        {loadState === 'ready' && products.length > 0 && (
          <>
            {tableMsg && <p className={`admin-msg admin-msg--${tableMsg.type}`}>{tableMsg.text}</p>}
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>{text.colName}</th>
                    <th>{text.colPrice}</th>
                    <th>{text.colRating}</th>
                    <th className="admin-table__stock-col">{text.colStock}</th>
                    <th>{text.colActions}</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((product) => (
                    <tr key={product.id}>
                      <td>
                        <strong>{product.name}</strong>
                        {product.categories?.length > 0 && (
                          <span className="admin-cat-tags">
                            {product.categories
                              .map((c) => text.categoryNames[c as ProductCategory] ?? c)
                              .join(' · ')}
                          </span>
                        )}
                      </td>
                      <td>{formatPrice(product.price)}</td>
                      <td>{product.averageRating != null ? product.averageRating.toFixed(1) : '—'}</td>
                      <td>
                        <div className="admin-stock">
                          <input
                            type="number"
                            min="0"
                            step="1"
                            value={stockDrafts[product.id] ?? ''}
                            onChange={(e) =>
                              setStockDrafts((prev) => ({ ...prev, [product.id]: e.target.value }))
                            }
                          />
                          <button
                            type="button"
                            className="admin-btn admin-btn--sm"
                            onClick={() => handleStockSave(product.id)}
                            disabled={
                              stockSavingId === product.id ||
                              stockDrafts[product.id] === String(product.stockQuantity)
                            }
                          >
                            {text.updateStock}
                          </button>
                        </div>
                      </td>
                      <td>
                        <div className="admin-row-actions">
                          <button
                            type="button"
                            className="admin-btn admin-btn--sm"
                            onClick={() => startEdit(product)}
                          >
                            {text.edit}
                          </button>
                          <button
                            type="button"
                            className="admin-btn admin-btn--sm admin-btn--danger"
                            onClick={() => handleDelete(product)}
                            disabled={deletingId === product.id}
                          >
                            {text.deleteLabel}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </section>
    </main>
  );
};

export default AdminPage;
