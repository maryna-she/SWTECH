import type { AdminText } from './admin.en';

export const adminDe: AdminText = {
  kicker: 'Admin',
  title: 'Produktverwaltung',
  intro: 'Produkte mit Übersetzungen, Kategorien, Fotos und Spezifikationen anlegen.',

  loading: 'Produkte werden geladen…',
  loadError: 'Produkte konnten nicht geladen werden.',
  empty: 'Noch keine Produkte. Lege das erste an.',

  newProduct: 'Neues Produkt',
  editProduct: 'Produkt bearbeiten',

  nameEnLabel: 'Name (Englisch)',
  nameDeLabel: 'Name (Deutsch)',
  descriptionEnLabel: 'Beschreibung (Englisch)',
  descriptionDeLabel: 'Beschreibung (Deutsch)',
  priceLabel: 'Preis (€)',
  stockLabel: 'Lagerbestand',
  categoriesLabel: 'Kategorien',
  imagesLabel: 'Foto-URLs',
  imagesHint: 'Eine Bild-URL pro Zeile.',
  specsEnLabel: 'Spezifikationen (Englisch)',
  specsDeLabel: 'Spezifikationen (Deutsch)',
  specsHint: 'Ein Eintrag pro Zeile.',

  save: 'Speichern',
  saving: 'Wird gespeichert…',
  cancel: 'Abbrechen',
  create: 'Anlegen',
  edit: 'Bearbeiten',
  saveError: 'Speichern fehlgeschlagen. Bitte versuche es erneut.',
  validationError: 'Bitte gib einen englischen Namen, einen Preis größer als 0 und einen Bestand von 0 oder mehr an.',

  deleteLabel: 'Löschen',
  confirmDelete: (name) => `„${name}“ löschen? Dies kann nicht rückgängig gemacht werden.`,
  deleteError: 'Das Produkt konnte nicht gelöscht werden.',
  deleteInUseError: 'Dieses Produkt kann nicht gelöscht werden, da es in bestehenden Bestellungen verwendet wird.',

  colName: 'Produkt',
  colPrice: 'Preis',
  colStock: 'Bestand',
  colRating: 'Bewertung',
  colActions: 'Aktionen',
  updateStock: 'Setzen',

  categoryNames: {
    hiking: 'Wandern',
    camping: 'Camping',
    surfing: 'Surfen',
    clothing: 'Kleidung',
    footwear: 'Schuhe',
  },
};
