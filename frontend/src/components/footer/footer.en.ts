export interface FooterText {
  tagline: string;
  navLabel: string;
  exploreHeading: string;
  allProducts: string;
  companyHeading: string;
  about: string;
  contacts: string;
  accountHeading: string;
  signIn: string;
  register: string;
  cart: string;
  stats: { value: string; label: string }[];
  copyright: string;
  privacy: string;
  imprint: string;
}

export const footerEn: FooterText = {
  tagline: 'Gear up for every route. Everything in one place.',
  navLabel: 'Footer navigation',
  exploreHeading: 'Explore',
  allProducts: 'All products',
  companyHeading: 'Company',
  about: 'About us',
  contacts: 'Contacts',
  accountHeading: 'Account',
  signIn: 'Sign in',
  register: 'Register',
  cart: 'Cart',
  stats: [
    { value: 'Handpicked', label: 'Every item we carry' },
    { value: 'Field-tested', label: 'Gear that performs' },
    { value: 'Expert', label: 'Advice you can trust' },
    { value: 'Built to last', label: 'Quality over quantity' },
  ],
  copyright: 'All rights reserved.',
  privacy: 'Privacy',
  imprint: 'Imprint',
};
