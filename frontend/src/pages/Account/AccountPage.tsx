import { useEffect, useState } from 'react';
import type { ChangeEvent } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/useAuth';
import HomeHeader from '../Home/HomeHeader';
import { homeDe } from '../Home/home.de';
import { homeEn } from '../Home/home.en';
import useLanguage from '../../context/useLanguage';
import {
  changePassword,
  deleteAccount,
  removeAvatar as deleteAvatarOnServer,
  setAvatar as saveAvatarOnServer,
  updateProfile,
} from '../../services/authService';
import { getMyOrders } from '../../services/orderService';
import type { Order } from '../../services/orderService';
import { getReturns, requestReturn } from '../../services/returnService';
import type { ReturnRequest, ReturnStatus } from '../../services/returnService';
import { accountDe } from './account.de';
import { accountEn } from './account.en';
import './AccountPage.css';

type Feedback = { type: 'ok' | 'err'; text: string } | null;

const AVATAR_SIZE = 160;

const errStatus = (error: unknown): number | undefined =>
  (error as { response?: { status?: number } })?.response?.status;

const splitName = (name: string) => {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const first = parts.shift() ?? '';
  return { first, last: parts.join(' ') };
};

// Crops+downscales the picked image client-side so the data URL we keep in
// localStorage (no backend field exists yet for avatars) stays small.
const readAvatarFile = (file: File): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(reader.error);
    reader.onload = () => {
      const img = new Image();
      img.onerror = reject;
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = AVATAR_SIZE;
        canvas.height = AVATAR_SIZE;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas not supported'));
          return;
        }
        const scale = Math.max(AVATAR_SIZE / img.width, AVATAR_SIZE / img.height);
        const w = img.width * scale;
        const h = img.height * scale;
        ctx.drawImage(img, (AVATAR_SIZE - w) / 2, (AVATAR_SIZE - h) / 2, w, h);
        resolve(canvas.toDataURL('image/jpeg', 0.85));
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });

const OrdersEmptyIcon = () => (
  <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M6 7h12l-1 13H7L6 7z" />
    <path d="M9 7V5a3 3 0 0 1 6 0v2" />
  </svg>
);

const CameraIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M4 8h3l1.5-2h7L17 8h3a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z" />
    <circle cx="12" cy="14" r="3.5" />
  </svg>
);

const AccountPage = () => {
  const { language, changeLanguage } = useLanguage();
  const { user, token, isAuthenticated, logoutUser, loginUser } = useAuth();
  const navigate = useNavigate();
  const headerText = language === 'de' ? homeDe : homeEn;
  const text = language === 'de' ? accountDe : accountEn;
  const locale = language === 'de' ? 'de-DE' : 'en-US';

  // Profile photo — now stored on the server, so it follows the account everywhere.
  const [avatarUrl, setAvatarUrl] = useState<string | null>(user?.avatarUrl ?? null);

  // Profile editing
  const [editing, setEditing] = useState(false);
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [profileMsg, setProfileMsg] = useState<Feedback>(null);
  const [savingProfile, setSavingProfile] = useState(false);

  // Password change
  const [showPassword, setShowPassword] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordMsg, setPasswordMsg] = useState<Feedback>(null);
  const [savingPassword, setSavingPassword] = useState(false);

  // Orders
  const [orders, setOrders] = useState<Order[]>([]);
  const [ordersState, setOrdersState] = useState<'loading' | 'ready' | 'error'>('loading');

  // Returns
  const [returns, setReturns] = useState<ReturnRequest[]>([]);
  const [returnItemId, setReturnItemId] = useState<string | null>(null);
  const [returnReason, setReturnReason] = useState('');
  const [returnMsg, setReturnMsg] = useState<Feedback>(null);
  const [submittingReturn, setSubmittingReturn] = useState(false);

  // Delete account
  const [showDelete, setShowDelete] = useState(false);
  const [deletePassword, setDeletePassword] = useState('');
  const [deleteError, setDeleteError] = useState('');
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0 });
  }, []);

  useEffect(() => {
    let active = true;
    getMyOrders()
      .then((data) => {
        if (active) {
          setOrders(data);
          setOrdersState('ready');
        }
      })
      .catch(() => {
        if (active) setOrdersState('error');
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    getReturns()
      .then((data) => {
        if (active) setReturns(data);
      })
      .catch(() => {
        /* returns are a supplementary status badge — ignore load failures */
      });
    return () => {
      active = false;
    };
  }, []);

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  const profileName = user?.name || text.fallbackName;
  const profileEmail = user?.email || text.fallbackEmail;
  const roleLabel = user?.role === 'ADMIN' ? text.roleAdmin : text.roleCustomer;
  const initials = profileName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();

  const formatPrice = (value: number) =>
    new Intl.NumberFormat(locale, { style: 'currency', currency: 'EUR' }).format(value);
  const formatDate = (iso: string) =>
    new Date(iso).toLocaleDateString(locale, { year: 'numeric', month: 'short', day: 'numeric' });
  const statusLabel = (status: string) => {
    switch (status) {
      case 'PAID':
        return text.statusPaid;
      case 'SHIPPED':
        return text.statusShipped;
      case 'CANCELLED':
        return text.statusCancelled;
      default:
        return text.statusCreated;
    }
  };

  const RETURN_WINDOW_MS = 30 * 24 * 60 * 60 * 1000;
  const withinReturnWindow = (createdAt: string) =>
    Date.now() - new Date(createdAt).getTime() <= RETURN_WINDOW_MS;

  const returnStatusLabel = (status: ReturnStatus) => {
    switch (status) {
      case 'PENDING':
        return text.returnStatusPending;
      case 'COMPLETED':
        return text.returnStatusCompleted;
      default:
        return text.returnStatusRequested;
    }
  };

  const handleLogout = () => {
    logoutUser();
    navigate('/');
  };

  const handleAvatarChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file || !user?.id) return;
    const dataUrl = await readAvatarFile(file);
    try {
      const updated = await saveAvatarOnServer(dataUrl);
      if (token) loginUser(token, updated);
      setAvatarUrl(updated.avatarUrl ?? dataUrl);
    } catch {
      /* ignore — avatar simply stays unchanged on failure */
    }
  };

  const handleAvatarRemove = async () => {
    if (!user?.id) return;
    try {
      const updated = await deleteAvatarOnServer();
      if (token) loginUser(token, updated);
      setAvatarUrl(null);
    } catch {
      /* ignore */
    }
  };

  const startReturn = (itemId: string) => {
    setReturnItemId(itemId);
    setReturnReason('');
    setReturnMsg(null);
  };

  const cancelReturn = () => {
    setReturnItemId(null);
    setReturnReason('');
    setReturnMsg(null);
  };

  const submitReturn = async (itemId: string) => {
    if (!returnReason.trim()) {
      setReturnMsg({ type: 'err', text: text.returnReasonMissing });
      return;
    }
    setSubmittingReturn(true);
    setReturnMsg(null);
    try {
      const created = await requestReturn(itemId, returnReason.trim());
      setReturns((prev) => [...prev, created]);
      setReturnItemId(null);
      setReturnReason('');
    } catch {
      setReturnMsg({ type: 'err', text: text.returnError });
    } finally {
      setSubmittingReturn(false);
    }
  };

  const startEdit = () => {
    const { first, last } = splitName(user?.name || '');
    setFirstName(first);
    setLastName(last);
    setEmail(user?.email || '');
    setProfileMsg(null);
    setEditing(true);
  };

  const submitProfile = async () => {
    setSavingProfile(true);
    setProfileMsg(null);
    try {
      const updated = await updateProfile({ firstName, secondName: lastName, email });
      if (token) loginUser(token, updated);
      setProfileMsg({ type: 'ok', text: text.profileSaved });
      setEditing(false);
    } catch (error) {
      setProfileMsg({
        type: 'err',
        text: errStatus(error) === 409 ? text.emailExists : text.profileError,
      });
    } finally {
      setSavingProfile(false);
    }
  };

  const submitPassword = async () => {
    setPasswordMsg(null);
    if (newPassword.length < 6) {
      setPasswordMsg({ type: 'err', text: text.passwordTooShort });
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordMsg({ type: 'err', text: text.passwordMismatch });
      return;
    }
    setSavingPassword(true);
    try {
      await changePassword(currentPassword, newPassword);
      setPasswordMsg({ type: 'ok', text: text.passwordSaved });
      setShowPassword(false);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (error) {
      setPasswordMsg({
        type: 'err',
        text: errStatus(error) === 401 ? text.passwordWrong : text.passwordError,
      });
    } finally {
      setSavingPassword(false);
    }
  };

  const handleDelete = async () => {
    if (!deletePassword.trim()) {
      setDeleteError(text.deletePasswordMissing);
      return;
    }
    if (!user?.id) {
      setDeleteError(text.deleteError);
      return;
    }
    setDeleting(true);
    setDeleteError('');
    try {
      await deleteAccount(user.id, deletePassword);
      logoutUser();
      navigate('/');
    } catch {
      setDeleteError(text.deleteError);
      setDeleting(false);
    }
  };

  return (
    <main className="home-shell account-shell">
      <HomeHeader text={headerText} language={language} onLanguageChange={changeLanguage} />

      <div className="account-layout">
        {/* Sidebar */}
        <aside className="account-sidebar">
          <div className="account-sidebar__card">
            <div className="account-avatar-wrap">
              {avatarUrl ? (
                <img src={avatarUrl} alt="" className="account-avatar account-avatar--photo" />
              ) : (
                <span className="account-avatar" aria-hidden="true">
                  {initials || 'R'}
                </span>
              )}
              <label className="account-avatar-edit" aria-label={text.changePhoto}>
                <CameraIcon />
                <input type="file" accept="image/*" onChange={handleAvatarChange} hidden />
              </label>
            </div>
            {avatarUrl && (
              <button type="button" className="account-avatar-remove" onClick={handleAvatarRemove}>
                {text.removePhoto}
              </button>
            )}
            <div className="account-sidebar__identity">
              <strong>{profileName}</strong>
              <span>{profileEmail}</span>
            </div>
            <span className="account-role-badge">{roleLabel}</span>
          </div>

          <nav className="account-nav" aria-label={text.title}>
            <a href="#account-profile" className="account-nav__item">{text.profileLabel}</a>
            <a href="#account-password" className="account-nav__item">{text.passwordLabel}</a>
            <a href="#account-orders" className="account-nav__item">{text.ordersLabel}</a>
            <a href="#account-security" className="account-nav__item">{text.securityLabel}</a>
            {user?.role === 'ADMIN' && (
              <Link to="/admin" className="account-nav__item account-nav__item--admin">
                {text.adminLabel}
              </Link>
            )}
          </nav>

          <button type="button" className="account-sidebar__logout" onClick={handleLogout}>
            {text.logout}
          </button>
        </aside>

        {/* Content */}
        <div className="account-content">
          <header className="account-head">
            <h1 className="account-title">{text.title}</h1>
            <p className="account-intro">
              {text.greeting}, {profileName}. {text.intro}
            </p>
          </header>

          {/* Profile */}
          <section id="account-profile" className="account-card" aria-label={text.profileLabel}>
            <div className="account-card__head">
              <h2>{text.profileLabel}</h2>
              {!editing && (
                <button type="button" className="account-btn account-btn--sm" onClick={startEdit}>
                  {text.edit}
                </button>
              )}
            </div>

            {!editing ? (
              <dl className="account-details">
                <div>
                  <dt>{text.nameLabel}</dt>
                  <dd>{profileName}</dd>
                </div>
                <div>
                  <dt>{text.emailLabel}</dt>
                  <dd>{profileEmail}</dd>
                </div>
                <div>
                  <dt>{text.roleLabel}</dt>
                  <dd>{roleLabel}</dd>
                </div>
              </dl>
            ) : (
              <form
                className="account-form"
                onSubmit={(event) => {
                  event.preventDefault();
                  submitProfile();
                }}
              >
                <div className="account-form__row">
                  <label className="account-field">
                    <span>{text.firstNameLabel}</span>
                    <input
                      type="text"
                      value={firstName}
                      onChange={(event) => setFirstName(event.target.value)}
                      autoComplete="given-name"
                    />
                  </label>
                  <label className="account-field">
                    <span>{text.lastNameLabel}</span>
                    <input
                      type="text"
                      value={lastName}
                      onChange={(event) => setLastName(event.target.value)}
                      autoComplete="family-name"
                    />
                  </label>
                </div>
                <label className="account-field">
                  <span>{text.emailLabel}</span>
                  <input
                    type="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    autoComplete="email"
                  />
                </label>
                <div className="account-form__actions">
                  <button
                    type="button"
                    className="account-btn"
                    onClick={() => {
                      setEditing(false);
                      setProfileMsg(null);
                    }}
                    disabled={savingProfile}
                  >
                    {text.cancel}
                  </button>
                  <button type="submit" className="account-btn account-btn--primary" disabled={savingProfile}>
                    {text.save}
                  </button>
                </div>
              </form>
            )}

            {profileMsg && (
              <p className={`account-msg account-msg--${profileMsg.type}`}>{profileMsg.text}</p>
            )}
          </section>

          {/* Password */}
          <section id="account-password" className="account-card" aria-label={text.passwordLabel}>
            <div className="account-card__head">
              <div>
                <h2>{text.passwordLabel}</h2>
                <p className="account-card__sub">{text.passwordText}</p>
              </div>
              {!showPassword && (
                <button
                  type="button"
                  className="account-btn account-btn--sm"
                  onClick={() => {
                    setShowPassword(true);
                    setPasswordMsg(null);
                  }}
                >
                  {text.changePassword}
                </button>
              )}
            </div>

            {showPassword && (
              <form
                className="account-form"
                onSubmit={(event) => {
                  event.preventDefault();
                  submitPassword();
                }}
              >
                <label className="account-field">
                  <span>{text.currentPasswordLabel}</span>
                  <input
                    type="password"
                    value={currentPassword}
                    onChange={(event) => setCurrentPassword(event.target.value)}
                    autoComplete="current-password"
                  />
                </label>
                <div className="account-form__row">
                  <label className="account-field">
                    <span>{text.newPasswordLabel}</span>
                    <input
                      type="password"
                      value={newPassword}
                      onChange={(event) => setNewPassword(event.target.value)}
                      autoComplete="new-password"
                    />
                  </label>
                  <label className="account-field">
                    <span>{text.confirmPasswordLabel}</span>
                    <input
                      type="password"
                      value={confirmPassword}
                      onChange={(event) => setConfirmPassword(event.target.value)}
                      autoComplete="new-password"
                    />
                  </label>
                </div>
                <div className="account-form__actions">
                  <button
                    type="button"
                    className="account-btn"
                    onClick={() => {
                      setShowPassword(false);
                      setCurrentPassword('');
                      setNewPassword('');
                      setConfirmPassword('');
                      setPasswordMsg(null);
                    }}
                    disabled={savingPassword}
                  >
                    {text.cancel}
                  </button>
                  <button type="submit" className="account-btn account-btn--primary" disabled={savingPassword}>
                    {text.changePassword}
                  </button>
                </div>
              </form>
            )}

            {passwordMsg && (
              <p className={`account-msg account-msg--${passwordMsg.type}`}>{passwordMsg.text}</p>
            )}
          </section>

          {/* Orders */}
          <section id="account-orders" className="account-card" aria-label={text.ordersLabel}>
            <div className="account-card__head">
              <h2>{text.ordersLabel}</h2>
            </div>

            {ordersState === 'loading' && <p className="account-empty">{text.ordersLoading}</p>}

            {ordersState === 'error' && (
              <div className="account-empty account-empty--error">
                <p>{text.ordersError}</p>
              </div>
            )}

            {ordersState === 'ready' && orders.length === 0 && (
              <div className="account-empty">
                <OrdersEmptyIcon />
                <p>{text.ordersEmpty}</p>
              </div>
            )}

            {ordersState === 'ready' && orders.length > 0 && (
              <ul className="account-orders">
                {orders.map((order) => (
                  <li key={order.id} className="account-order">
                    <div className="account-order__head">
                      <div>
                        <strong>#{order.id}</strong>
                        <span className="account-order__date">{formatDate(order.createdAt)}</span>
                      </div>
                      <span className={`account-status account-status--${order.status.toLowerCase()}`}>
                        {statusLabel(order.status)}
                      </span>
                    </div>
                    <ul className="account-order__items">
                      {order.items.map((item) => {
                        const existingReturn = returns.find((r) => r.orderItemId === item.id);
                        return (
                          <li key={item.productId}>
                            <div className="account-order-item__row">
                              <span>
                                {item.quantity} × {item.productName ?? '—'}
                              </span>
                              <span>{formatPrice(item.subTotal)}</span>
                            </div>

                            {order.status !== 'CANCELLED' && (
                              existingReturn ? (
                                <span
                                  className={`account-return-status account-return-status--${existingReturn.returnStatus.toLowerCase()}`}
                                >
                                  {returnStatusLabel(existingReturn.returnStatus)}
                                </span>
                              ) : !withinReturnWindow(order.createdAt) ? (
                                <span className="account-return-status account-return-status--expired">
                                  {text.returnExpired}
                                </span>
                              ) : returnItemId === item.id ? (
                                <form
                                  className="account-return-form"
                                  onSubmit={(event) => {
                                    event.preventDefault();
                                    submitReturn(item.id);
                                  }}
                                >
                                  <input
                                    type="text"
                                    value={returnReason}
                                    onChange={(event) => setReturnReason(event.target.value)}
                                    placeholder={text.returnReasonPlaceholder}
                                    autoFocus
                                  />
                                  <div className="account-return-form__actions">
                                    <button
                                      type="button"
                                      className="account-btn account-btn--sm"
                                      onClick={cancelReturn}
                                      disabled={submittingReturn}
                                    >
                                      {text.cancel}
                                    </button>
                                    <button
                                      type="submit"
                                      className="account-btn account-btn--sm account-btn--primary"
                                      disabled={submittingReturn}
                                    >
                                      {submittingReturn ? text.returnSubmitting : text.returnSubmit}
                                    </button>
                                  </div>
                                  {returnMsg && (
                                    <p className={`account-msg account-msg--${returnMsg.type}`}>{returnMsg.text}</p>
                                  )}
                                </form>
                              ) : (
                                <button
                                  type="button"
                                  className="account-return-btn"
                                  onClick={() => startReturn(item.id)}
                                >
                                  {text.requestReturn}
                                </button>
                              )
                            )}
                          </li>
                        );
                      })}
                    </ul>
                    <div className="account-order__total">
                      <span>{text.orderTotal}</span>
                      <strong>{formatPrice(order.totalPrice)}</strong>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* Account / security */}
          <section id="account-security" className="account-card" aria-label={text.securityLabel}>
            <div className="account-card__head">
              <h2>{text.securityLabel}</h2>
            </div>

            <div className="account-row">
              <div className="account-row__info">
                <strong>{text.logoutTitle}</strong>
                <span>{text.logoutText}</span>
              </div>
              <button type="button" className="account-btn" onClick={handleLogout}>
                {text.logout}
              </button>
            </div>

            <div className="account-row account-row--danger">
              <div className="account-row__info">
                <strong>{text.deleteTitle}</strong>
                <span>{text.deleteText}</span>
              </div>
              {!showDelete && (
                <button
                  type="button"
                  className="account-btn account-btn--danger"
                  onClick={() => setShowDelete(true)}
                >
                  {text.deleteButton}
                </button>
              )}
            </div>

            {showDelete && (
              <form
                className="account-delete"
                onSubmit={(event) => {
                  event.preventDefault();
                  handleDelete();
                }}
              >
                <label htmlFor="account-delete-password">{text.deletePasswordLabel}</label>
                <input
                  id="account-delete-password"
                  type="password"
                  autoComplete="current-password"
                  placeholder={text.deletePasswordPlaceholder}
                  value={deletePassword}
                  onChange={(event) => setDeletePassword(event.target.value)}
                />
                {deleteError && <p className="account-msg account-msg--err">{deleteError}</p>}
                <div className="account-form__actions">
                  <button
                    type="button"
                    className="account-btn"
                    onClick={() => {
                      setShowDelete(false);
                      setDeletePassword('');
                      setDeleteError('');
                    }}
                    disabled={deleting}
                  >
                    {text.deleteCancel}
                  </button>
                  <button type="submit" className="account-btn account-btn--danger" disabled={deleting}>
                    {deleting ? text.deletePending : text.deleteConfirm}
                  </button>
                </div>
              </form>
            )}
          </section>
        </div>
      </div>
    </main>
  );
};

export default AccountPage;
