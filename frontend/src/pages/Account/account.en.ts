export interface AccountText {
  title: string;
  greeting: string;
  intro: string;
  roleCustomer: string;
  roleAdmin: string;
  fallbackName: string;
  fallbackEmail: string;
  changePhoto: string;
  removePhoto: string;

  profileLabel: string;
  nameLabel: string;
  emailLabel: string;
  roleLabel: string;
  edit: string;
  firstNameLabel: string;
  lastNameLabel: string;
  save: string;
  cancel: string;
  profileSaved: string;
  profileError: string;
  emailExists: string;

  passwordLabel: string;
  passwordText: string;
  changePassword: string;
  currentPasswordLabel: string;
  newPasswordLabel: string;
  confirmPasswordLabel: string;
  passwordSaved: string;
  passwordMismatch: string;
  passwordTooShort: string;
  passwordWrong: string;
  passwordError: string;

  ordersLabel: string;
  ordersLoading: string;
  ordersEmpty: string;
  ordersError: string;
  orderTotal: string;
  orderItems: string;
  statusCreated: string;
  statusPaid: string;
  statusShipped: string;
  statusCancelled: string;

  requestReturn: string;
  returnReasonPlaceholder: string;
  returnReasonMissing: string;
  returnSubmit: string;
  returnSubmitting: string;
  returnError: string;
  returnStatusRequested: string;
  returnStatusPending: string;
  returnStatusCompleted: string;
  returnExpired: string;

  securityLabel: string;
  adminLabel: string;
  logoutTitle: string;
  logoutText: string;
  logout: string;
  deleteTitle: string;
  deleteText: string;
  deleteButton: string;
  deletePasswordLabel: string;
  deletePasswordPlaceholder: string;
  deleteConfirm: string;
  deleteCancel: string;
  deletePending: string;
  deleteError: string;
  deletePasswordMissing: string;
}

export const accountEn: AccountText = {
  title: 'My account',
  greeting: 'Hello',
  intro: 'Manage your details, password, and orders.',
  roleCustomer: 'Customer',
  roleAdmin: 'Administrator',
  fallbackName: 'Roamly customer',
  fallbackEmail: 'No email saved',
  changePhoto: 'Change photo',
  removePhoto: 'Remove photo',

  profileLabel: 'Profile',
  nameLabel: 'Name',
  emailLabel: 'Email',
  roleLabel: 'Account type',
  edit: 'Edit',
  firstNameLabel: 'First name',
  lastNameLabel: 'Last name',
  save: 'Save changes',
  cancel: 'Cancel',
  profileSaved: 'Profile updated.',
  profileError: 'Could not save your changes. Please try again.',
  emailExists: 'That email is already in use.',

  passwordLabel: 'Password',
  passwordText: 'Change the password you use to sign in.',
  changePassword: 'Change password',
  currentPasswordLabel: 'Current password',
  newPasswordLabel: 'New password',
  confirmPasswordLabel: 'Confirm new password',
  passwordSaved: 'Password changed.',
  passwordMismatch: 'The new passwords do not match.',
  passwordTooShort: 'New password must be at least 6 characters.',
  passwordWrong: 'Your current password is incorrect.',
  passwordError: 'Could not change the password. Please try again.',

  ordersLabel: 'Order history',
  ordersLoading: 'Loading your orders…',
  ordersEmpty: 'You have no orders yet.',
  ordersError: 'Could not load your orders.',
  orderTotal: 'Total',
  orderItems: 'Items',
  statusCreated: 'Processing',
  statusPaid: 'Paid',
  statusShipped: 'Shipped',
  statusCancelled: 'Cancelled',

  requestReturn: 'Request return',
  returnReasonPlaceholder: 'Why are you returning this item?',
  returnReasonMissing: 'Please tell us why you want to return this item.',
  returnSubmit: 'Submit request',
  returnSubmitting: 'Submitting…',
  returnError: 'Could not submit the return request. Please try again.',
  returnStatusRequested: 'Return requested',
  returnStatusPending: 'Return pending',
  returnStatusCompleted: 'Return completed',
  returnExpired: 'Return period expired (30 days)',

  securityLabel: 'Account',
  adminLabel: 'Admin · Products',
  logoutTitle: 'Sign out',
  logoutText: 'End your session on this device.',
  logout: 'Log out',
  deleteTitle: 'Delete account',
  deleteText: 'Permanently close your Roamly account. This cannot be undone.',
  deleteButton: 'Delete account',
  deletePasswordLabel: 'Confirm with your password',
  deletePasswordPlaceholder: 'Current password',
  deleteConfirm: 'Delete permanently',
  deleteCancel: 'Cancel',
  deletePending: 'Deleting…',
  deleteError: 'Could not delete the account. Check your password and try again.',
  deletePasswordMissing: 'Please enter your password to confirm.',
};
