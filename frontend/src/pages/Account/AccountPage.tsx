import { useEffect, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/useAuth';
import HomeHeader from '../Home/HomeHeader';
import { homeDe } from '../Home/home.de';
import { homeEn } from '../Home/home.en';
import useLanguage from '../../context/useLanguage';
import {
  changePassword,
  deleteAccount,
  updateProfile,
} from '../../services/authService';
import { getMyOrders } from '../../services/orderService';
import type { Order } from '../../services/orderService';
import { accountDe } from './account.de';
import { accountEn } from './account.en';
import './AccountPage.css';

type Feedback = { type: 'ok' | 'err'; text: string } | null;

const errStatus = (error: unknown): number | undefined =>
  (error as { response?: { status?: number } })?.response?.status;

const splitName = (name: string) => {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const first = parts.shift() ?? '';
  return { first, last: parts.join(' ') };
};

const AccountPage = () => {
  const { language, changeLanguage } = useLanguage();
  const { user, token, isAuthenticated, logoutUser, loginUser } = useAuth();
  const navigate = useNavigate();
  const headerText = language === 'de' ? homeDe : homeEn;
  const text = language === 'de' ? accountDe : accountEn;
  const locale = language === 'de' ? 'de-DE' : 'en-US';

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
    setOrdersState('loading');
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

  const handleLogout = () => {
    logoutUser();
    navigate('/');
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

      <div className="account-page">
        <header className="account-head">
          <span className="account-avatar" aria-hidden="true">
            {initials || 'R'}
          </span>
          <div>
            <h1 className="account-title">{text.title}</h1>
            <p className="account-intro">
              {text.greeting}, {profileName}. {text.intro}
            </p>
          </div>
        </header>

        {/* Profile */}
        <section className="account-card" aria-label={text.profileLabel}>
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
        <section className="account-card" aria-label={text.passwordLabel}>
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
        <section className="account-card" aria-label={text.ordersLabel}>
          <div className="account-card__head">
            <h2>{text.ordersLabel}</h2>
          </div>

          {ordersState === 'loading' && <p className="account-empty">{text.ordersLoading}</p>}
          {ordersState === 'error' && (
            <p className="account-empty account-empty--error">{text.ordersError}</p>
          )}
          {ordersState === 'ready' && orders.length === 0 && (
            <p className="account-empty">{text.ordersEmpty}</p>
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
                    {order.items.map((item) => (
                      <li key={item.id}>
                        <span>
                          {item.quantity} × {item.productName ?? '—'}
                        </span>
                        <span>{formatPrice(item.subtotal)}</span>
                      </li>
                    ))}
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
        <section className="account-card" aria-label={text.securityLabel}>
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
    </main>
  );
};

export default AccountPage;
