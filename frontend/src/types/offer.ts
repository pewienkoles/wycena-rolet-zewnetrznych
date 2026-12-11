export type BlindProfile = 'PA39' | 'PA43';

export type PriceType = 'm2' | 'mbS' | 'mbW' | 'szt' | '%';

export interface Client {
  id?: number;
  firma: string;
  imie: string;
  nazwisko: string;
  nip: string;
  telefon: string;
  email: string;
}

export interface BlindPartColors {
  isUnified: boolean;
  boxOut: string;
  boxIn: string;
  profile: string;
  botList: string;
  leaders: string;
  adapter: string;
}

export interface OfferAddonEntry {
  id: number | string;
  name: string;
  price: number;
  priceType: PriceType;
  quantity: number;
}

export interface DividedSection {
  id: string;
  widthMm: number;
  heightMm: number;
  profile: BlindProfile;
  motorName: string;
  transferDrive: boolean;
  sectionPrice: number;
}

export interface OfferItem {
  id: string;
  modelName: string;
  quantity: number;
  widthMm: number;
  heightMm: number;
  boxHeightMm: number;
  areaM2: number;
  weightKg: number;
  minAreaApplied?: boolean;
  profile: BlindProfile;
  colorLabel: string;
  colors?: BlindPartColors;
  motorName: string;
  addons: OfferAddonEntry[];
  automation: OfferAddonEntry[];
  dividedSections?: DividedSection[];
  unitPrice: number;
  price: number;
  totalPrice: number;
}

export interface OfferSummary {
  id: number;
  name: string;
  clientId: number | null;
  createdAt: string;
  clientName: string | null;
  total: number;
}

export interface Offer {
  id?: number;
  name: string;
  clientId: number | null;
  items: OfferItem[];
  createdAt?: string;
}

export interface QuoteSettings {
  vatMode: 'netto' | 'brutto';
  currency: 'PLN' | 'EUR';
  eurRate: number;
  customOrderText: string;
  customOrderValue: number;
}