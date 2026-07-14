/**
 * Service de gestion des dossiers en sessionStorage
 * Permet la sauvegarde locale sans authentification
 */

const LOCAL_DOSSIERS_KEY = 'vlc_local_dossiers';

export interface LocalDossierPhoto {
  id: string;
  url: string;
  type: 'personal' | 'satellite' | 'streetview';
  caption?: string;
  angle?: number | null;
  pitch?: number | null;
  timestamp?: string;
}

export interface LocalDossierFormData {
  address: string;
  postalCode: string;
  city: string;
  propertyType: 'maison' | 'appartement';
  email: string;
  surface_principale: string;
  caves: string;
  greniers: string;
  terrasses: string;
  balcons: string;
  garages_attenants: string;
  remises: string;
  buanderies: string;
  veranda?: string;
  loggias?: string;              // Loggia / terrasse couverte / pergola
  grenier_amenageable?: boolean; // Coefficient distinct selon codification départementale (ex. SIP 91)
  garage_detache: string;
  piscine_surface: string;
  piscine_chauffee: boolean;
  abri_jardin: string;
  autres_dependances?: string; // deprecated, jamais utilisé
  eau_courante: boolean;
  gaz: boolean;
  electricite: boolean;
  tout_a_legout: boolean;
  vide_ordures: boolean;
  ascenseur?: boolean;
  baignoires: string;
  douches: string;
  lavabos: string;
  wc: string;
  pieces_chauffees: string;
  // Dépendances isolées
  cave_isolee?: string;
  cellier_isole?: string;
  buanderie_isolee?: string;
  terrasse_isolee?: string;
  garage_detache_categorie?: string; // Legacy 1-8
  garage_detache_type?: string;      // A/B/C/D — nomenclature dépendances DGFiP
  piscine_categorie?: string;
  piscine_fixee_au_sol?: boolean;
  // Surfaces
  surface_mansardee?: string;
  // Caractéristiques
  categorie: string;
  caractere_architectural: string;
  impression_ensemble: string;
  etat_entretien: string;
  situation_generale?: string;
  situation_particuliere: string;
  dpeClasse?: string;
  taxe_fonciere_actuelle: string;
  taxYear: string;
  [key: string]: any;
}

export interface LocalDossierVLCResult {
  surface_ponderee_totale: number;
  correctif_ensemble: number;
  vlb_1970: number;
  vlc_1970: number;
  rvl_actualisee: number;
  base_imposition: number;
  taxe_fonciere_estimee: number;
  details?: any;
  [key: string]: any;
}

export interface LocalDossier {
  localId: string;
  createdAt: string;
  updatedAt: string;
  formData: LocalDossierFormData;
  vlcResult: LocalDossierVLCResult;
  photos: LocalDossierPhoto[];
  syncedToServer: boolean;
  serverId?: string;
}

/**
 * Récupère tous les dossiers locaux
 */
export function getAllLocalDossiers(): LocalDossier[] {
  try {
    const stored = sessionStorage.getItem(LOCAL_DOSSIERS_KEY);
    if (!stored) return [];
    return JSON.parse(stored);
  } catch (error) {
    console.error('Erreur lecture dossiers locaux:', error);
    return [];
  }
}

/**
 * Récupère un dossier local par son ID
 */
export function getLocalDossier(localId: string): LocalDossier | null {
  const dossiers = getAllLocalDossiers();
  return dossiers.find(d => d.localId === localId) || null;
}

/**
 * Sauvegarde un nouveau dossier local
 * @returns L'ID local généré
 */
export function saveLocalDossier(dossier: Omit<LocalDossier, 'localId' | 'createdAt' | 'updatedAt' | 'syncedToServer'>): string {
  const localId = crypto.randomUUID();
  const now = new Date().toISOString();
  
  const newDossier: LocalDossier = {
    localId,
    createdAt: now,
    updatedAt: now,
    formData: dossier.formData,
    vlcResult: dossier.vlcResult,
    photos: dossier.photos || [],
    syncedToServer: false,
  };
  
  const dossiers = getAllLocalDossiers();
  dossiers.push(newDossier);
  
  sessionStorage.setItem(LOCAL_DOSSIERS_KEY, JSON.stringify(dossiers));
  console.log(`✅ Dossier local sauvegardé: ${localId}`);
  
  return localId;
}

/**
 * Met à jour un dossier local existant
 */
export function updateLocalDossier(localId: string, updates: Partial<LocalDossier>): boolean {
  const dossiers = getAllLocalDossiers();
  const index = dossiers.findIndex(d => d.localId === localId);
  
  if (index === -1) {
    console.error(`Dossier local non trouvé: ${localId}`);
    return false;
  }
  
  dossiers[index] = {
    ...dossiers[index],
    ...updates,
    updatedAt: new Date().toISOString(),
  };
  
  sessionStorage.setItem(LOCAL_DOSSIERS_KEY, JSON.stringify(dossiers));
  return true;
}

/**
 * Marque un dossier comme synchronisé avec le serveur
 */
export function markAsSynced(localId: string, serverId: string): boolean {
  return updateLocalDossier(localId, {
    syncedToServer: true,
    serverId,
  });
}

/**
 * Supprime un dossier local
 */
export function deleteLocalDossier(localId: string): boolean {
  const dossiers = getAllLocalDossiers();
  const filtered = dossiers.filter(d => d.localId !== localId);
  
  if (filtered.length === dossiers.length) {
    return false; // Rien supprimé
  }
  
  sessionStorage.setItem(LOCAL_DOSSIERS_KEY, JSON.stringify(filtered));
  console.log(`🗑️ Dossier local supprimé: ${localId}`);
  return true;
}

/**
 * Récupère les dossiers non synchronisés
 */
export function getUnsyncedDossiers(): LocalDossier[] {
  return getAllLocalDossiers().filter(d => !d.syncedToServer);
}

/**
 * Vérifie si un dossier local existe
 */
export function hasLocalDossier(localId: string): boolean {
  return getLocalDossier(localId) !== null;
}
