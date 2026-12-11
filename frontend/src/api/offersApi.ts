import type { Client, Offer, OfferSummary } from '../types/offer';

const API_BASE = import.meta.env.VITE_API_URL ?? '/api';
const LOCAL_CLIENTS_KEY = 'wycena_rolet_clients_v1';
const LOCAL_OFFERS_KEY = 'wycena_rolet_offers_v1';

function readLocal<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeLocal<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // pomijamy błędy limitu pamięci przeglądarki
  }
}

export async function fetchClients(): Promise<{ clients: Client[]; online: boolean }> {
  try {
    const res = await fetch(`${API_BASE}/clients`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const clients = (await res.json()) as Client[];
    writeLocal(LOCAL_CLIENTS_KEY, clients);
    return { clients, online: true };
  } catch {
    return { clients: readLocal<Client[]>(LOCAL_CLIENTS_KEY, []), online: false };
  }
}

export async function createClient(client: Client): Promise<{ client: Client; online: boolean }> {
  try {
    const res = await fetch(`${API_BASE}/clients`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(client),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const saved = (await res.json()) as Client;
    return { client: saved, online: true };
  } catch {
    const existing = readLocal<Client[]>(LOCAL_CLIENTS_KEY, []);
    const saved: Client = { ...client, id: client.id ?? Date.now() };
    const next = existing.some((c) => c.id === saved.id)
      ? existing.map((c) => (c.id === saved.id ? saved : c))
      : [...existing, saved];
    writeLocal(LOCAL_CLIENTS_KEY, next);
    return { client: saved, online: false };
  }
}

export async function fetchOffers(): Promise<{ offers: OfferSummary[]; online: boolean }> {
  try {
    const res = await fetch(`${API_BASE}/offers`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const offers = (await res.json()) as OfferSummary[];
    return { offers, online: true };
  } catch {
    const localOffers = readLocal<Offer[]>(LOCAL_OFFERS_KEY, []);
    const clients = readLocal<Client[]>(LOCAL_CLIENTS_KEY, []);
    const summaries: OfferSummary[] = localOffers.map((o) => {
      const client = clients.find((c) => c.id === o.clientId);
      const clientName = client
        ? client.firma || `${client.imie} ${client.nazwisko}`.trim()
        : null;
      const total = (o.items ?? []).reduce(
        (sum, item) => sum + (item.totalPrice ?? item.price ?? 0),
        0
      );
      return {
        id: o.id ?? 0,
        name: o.name,
        clientId: o.clientId,
        createdAt: o.createdAt ?? new Date().toISOString(),
        clientName,
        total,
      };
    });
    return { offers: summaries, online: false };
  }
}

export async function fetchOfferById(id: number): Promise<Offer | null> {
  try {
    const res = await fetch(`${API_BASE}/offers/${id}`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return (await res.json()) as Offer | null;
  } catch {
    const localOffers = readLocal<Offer[]>(LOCAL_OFFERS_KEY, []);
    return localOffers.find((o) => o.id === id) ?? null;
  }
}

export async function saveOffer(offer: Offer): Promise<{ offer: Offer; online: boolean }> {
  try {
    const res = await fetch(`${API_BASE}/offers`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(offer),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const saved = (await res.json()) as Offer;
    return { offer: saved, online: true };
  } catch {
    const existing = readLocal<Offer[]>(LOCAL_OFFERS_KEY, []);
    const saved: Offer = {
      ...offer,
      id: offer.id ?? Date.now(),
      createdAt: offer.createdAt ?? new Date().toISOString(),
    };
    const next = existing.some((o) => o.id === saved.id)
      ? existing.map((o) => (o.id === saved.id ? saved : o))
      : [saved, ...existing];
    writeLocal(LOCAL_OFFERS_KEY, next);
    return { offer: saved, online: false };
  }
}

export async function duplicateOffer(id: number): Promise<{ offer: Offer; online: boolean }> {
  try {
    const res = await fetch(`${API_BASE}/offers/${id}/duplicate`, { method: 'POST' });
    if (res.ok) {
      return { offer: (await res.json()) as Offer, online: true };
    }
    if (res.status !== 404 && res.status !== 405) {
      throw new Error(`HTTP ${res.status}`);
    }
  } catch {
    // fallback pobranie  zapis kopii
  }

  const source = await fetchOfferById(id);
  if (!source) {
    throw new Error('Nie znaleziono oferty do zduplikowania');
  }
  return saveOffer({
    name: `${source.name} (kopia)`,
    clientId: source.clientId,
    items: source.items ?? [],
  });
}