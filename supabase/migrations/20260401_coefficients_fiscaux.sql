-- ============================================================
-- Migration : Coefficients fiscaux VLC dans Supabase
-- Permet la consultation et la mise à jour sans redéploiement
-- ============================================================

-- ─────────────────────────────────────────────────────────────
-- TABLE 1 : Coefficients d'actualisation départementaux
-- Source : Tableau 230 BOFiP - Arrêté 11/12/1980
-- Tier 1 : DB-first, fallback TypeScript si indisponible
-- ─────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS coefficients_actualisation (
  code_departement  text PRIMARY KEY,
  nom_departement   text NOT NULL,
  coefficient       float8 NOT NULL,
  source_legale     text NOT NULL DEFAULT 'Tableau 230 BOFiP - Arrêté 11/12/1980',
  updated_at        timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE coefficients_actualisation ENABLE ROW LEVEL SECURITY;

CREATE POLICY "coefficients_actualisation_public_read"
  ON coefficients_actualisation FOR SELECT USING (true);

CREATE POLICY "coefficients_actualisation_admin_write"
  ON coefficients_actualisation FOR ALL
  USING (EXISTS (
    SELECT 1 FROM user_roles
    WHERE user_id = auth.uid() AND role = 'admin'
  ));

-- Seed : 103 départements (métropole + DOM-TOM)
INSERT INTO coefficients_actualisation (code_departement, nom_departement, coefficient) VALUES
  ('01', 'Ain', 1.60),
  ('02', 'Aisne', 1.75),
  ('03', 'Allier', 1.60),
  ('04', 'Alpes-de-Haute-Provence', 1.65),
  ('05', 'Hautes-Alpes', 1.67),
  ('06', 'Alpes-Maritimes', 1.55),
  ('07', 'Ardèche', 1.59),
  ('08', 'Ardennes', 1.72),
  ('09', 'Ariège', 1.56),
  ('10', 'Aube', 1.71),
  ('11', 'Aude', 1.54),
  ('12', 'Aveyron', 1.56),
  ('13', 'Bouches-du-Rhône', 1.54),
  ('14', 'Calvados', 1.69),
  ('15', 'Cantal', 1.52),
  ('16', 'Charente', 1.62),
  ('17', 'Charente-Maritime', 1.62),
  ('18', 'Cher', 1.67),
  ('19', 'Corrèze', 1.58),
  ('21', 'Côte-d''Or', 1.68),
  ('22', 'Côtes-d''Armor', 1.60),
  ('23', 'Creuse', 1.52),
  ('24', 'Dordogne', 1.56),
  ('25', 'Doubs', 1.72),
  ('26', 'Drôme', 1.62),
  ('27', 'Eure', 1.73),
  ('28', 'Eure-et-Loir', 1.70),
  ('29', 'Finistère', 1.57),
  ('2A', 'Corse-du-Sud', 1.50),
  ('2B', 'Haute-Corse', 1.50),
  ('30', 'Gard', 1.58),
  ('31', 'Haute-Garonne', 1.65),
  ('32', 'Gers', 1.54),
  ('33', 'Gironde', 1.63),
  ('34', 'Hérault', 1.58),
  ('35', 'Ille-et-Vilaine', 1.67),
  ('36', 'Indre', 1.60),
  ('37', 'Indre-et-Loire', 1.67),
  ('38', 'Isère', 1.67),
  ('39', 'Jura', 1.65),
  ('40', 'Landes', 1.58),
  ('41', 'Loir-et-Cher', 1.59),
  ('42', 'Loire', 1.66),
  ('43', 'Haute-Loire', 1.57),
  ('44', 'Loire-Atlantique', 1.67),
  ('45', 'Loiret', 1.64),
  ('46', 'Lot', 1.73),
  ('47', 'Lot-et-Garonne', 1.57),
  ('48', 'Lozère', 1.50),
  ('49', 'Maine-et-Loire', 1.63),
  ('50', 'Manche', 1.70),
  ('51', 'Marne', 1.75),
  ('52', 'Haute-Marne', 1.65),
  ('53', 'Mayenne', 1.62),
  ('54', 'Meurthe-et-Moselle', 1.74),
  ('55', 'Meuse', 1.68),
  ('56', 'Morbihan', 1.60),
  ('57', 'Moselle', 1.77),
  ('58', 'Nièvre', 1.58),
  ('59', 'Nord', 1.80),
  ('60', 'Oise', 1.79),
  ('61', 'Orne', 1.64),
  ('62', 'Pas-de-Calais', 1.77),
  ('63', 'Puy-de-Dôme', 1.62),
  ('64', 'Pyrénées-Atlantiques', 1.59),
  ('65', 'Hautes-Pyrénées', 1.55),
  ('66', 'Pyrénées-Orientales', 1.52),
  ('67', 'Bas-Rhin', 1.82),
  ('68', 'Haut-Rhin', 1.80),
  ('69', 'Rhône', 1.69),
  ('70', 'Haute-Saône', 1.68),
  ('71', 'Saône-et-Loire', 1.63),
  ('72', 'Sarthe', 1.66),
  ('73', 'Savoie', 1.62),
  ('74', 'Haute-Savoie', 1.68),
  ('75', 'Paris', 1.89),
  ('76', 'Seine-Maritime', 1.74),
  ('77', 'Seine-et-Marne', 1.85),
  ('78', 'Yvelines', 1.88),
  ('79', 'Deux-Sèvres', 1.61),
  ('80', 'Somme', 1.74),
  ('81', 'Tarn', 1.58),
  ('82', 'Tarn-et-Garonne', 1.57),
  ('83', 'Var', 1.56),
  ('84', 'Vaucluse', 1.57),
  ('85', 'Vendée', 1.64),
  ('86', 'Vienne', 1.63),
  ('87', 'Haute-Vienne', 1.60),
  ('88', 'Vosges', 1.72),
  ('89', 'Yonne', 1.65),
  ('90', 'Territoire de Belfort', 1.74),
  ('91', 'Essonne', 1.87),
  ('92', 'Hauts-de-Seine', 1.90),
  ('93', 'Seine-Saint-Denis', 1.86),
  ('94', 'Val-de-Marne', 1.88),
  ('95', 'Val-d''Oise', 1.86),
  ('971', 'Guadeloupe', 1.50),
  ('972', 'Martinique', 1.50),
  ('973', 'Guyane', 1.50),
  ('974', 'La Réunion', 1.50),
  ('976', 'Mayotte', 1.50)
ON CONFLICT (code_departement) DO NOTHING;


-- ─────────────────────────────────────────────────────────────
-- TABLE 2 : Coefficients de revalorisation annuels
-- Source : Article 1518 bis CGI - Loi de Finances
-- Tier 1 : DB-first, fallback TypeScript si indisponible
-- ─────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS coefficients_revalorisation (
  annee         integer PRIMARY KEY,
  taux_annuel   float8 NOT NULL,
  taux_cumule   float8,           -- pré-calculé si disponible, NULL sinon
  source_legale text NOT NULL DEFAULT 'Art. 1518 bis CGI',
  updated_at    timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE coefficients_revalorisation ENABLE ROW LEVEL SECURITY;

CREATE POLICY "coefficients_revalorisation_public_read"
  ON coefficients_revalorisation FOR SELECT USING (true);

CREATE POLICY "coefficients_revalorisation_admin_write"
  ON coefficients_revalorisation FOR ALL
  USING (EXISTS (
    SELECT 1 FROM user_roles
    WHERE user_id = auth.uid() AND role = 'admin'
  ));

-- Seed : 1981→2026 (taux_cumule pré-calculé pour 2020-2026)
INSERT INTO coefficients_revalorisation (annee, taux_annuel, taux_cumule) VALUES
  (1981, 1.10, NULL),
  (1982, 1.11, NULL),
  (1983, 1.13, NULL),
  (1984, 1.12, NULL),
  (1985, 1.08, NULL),
  (1986, 1.08, NULL),
  (1987, 1.05, NULL),
  (1988, 1.03, NULL),
  (1989, 1.04, NULL),
  (1990, 1.01, NULL),
  (1991, 1.03, NULL),
  (1992, 1.01, NULL),
  (1993, 1.03, NULL),
  (1994, 1.03, NULL),
  (1995, 1.02, NULL),
  (1996, 1.01, NULL),
  (1997, 1.01, NULL),
  (1998, 1.011, NULL),
  (1999, 1.01, NULL),
  (2000, 1.01, NULL),
  (2001, 1.01, NULL),
  (2002, 1.01, NULL),
  (2003, 1.015, NULL),
  (2004, 1.015, NULL),
  (2005, 1.018, NULL),
  (2006, 1.018, NULL),
  (2007, 1.018, NULL),
  (2008, 1.016, NULL),
  (2009, 1.025, NULL),
  (2010, 1.012, NULL),
  (2011, 1.02, NULL),
  (2012, 1.018, NULL),
  (2013, 1.018, NULL),
  (2014, 1.009, NULL),
  (2015, 1.009, NULL),
  (2016, 1.01, NULL),
  (2017, 1.004, NULL),
  (2018, 1.012, NULL),
  (2019, 1.022, NULL),
  (2020, 1.012, 3.236),
  (2021, 1.002, 3.243),
  (2022, 1.034, 3.353),
  (2023, 1.071, 3.591),
  (2024, 1.039, 3.731),
  (2025, 1.017, 3.795),
  (2026, 1.008, 3.825)
ON CONFLICT (annee) DO NOTHING;


-- ─────────────────────────────────────────────────────────────
-- TABLE 3 : Paramètres de calcul VLC (audit / consultation)
-- Tier 2 : TypeScript reste authoritative pour les calculs
-- Modification ici n'affecte PAS les calculs (miroir uniquement)
-- ─────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS vlc_parametres_calcul (
  id            serial PRIMARY KEY,
  groupe        text NOT NULL,
  code          text NOT NULL,
  valeur        float8 NOT NULL,
  libelle       text,
  source_legale text,
  UNIQUE(groupe, code)
);

ALTER TABLE vlc_parametres_calcul ENABLE ROW LEVEL SECURITY;

CREATE POLICY "vlc_parametres_public_read"
  ON vlc_parametres_calcul FOR SELECT USING (true);

-- Seed : tous les coefficients de vlcHabitationCalculations.ts

-- Entretien (Art. 324 P CGI)
INSERT INTO vlc_parametres_calcul (groupe, code, valeur, libelle, source_legale) VALUES
  ('entretien', 'excellent', 1.20, 'Excellent', 'Art. 324 P annexe III CGI'),
  ('entretien', 'bon',       1.10, 'Bon',       'Art. 324 P annexe III CGI'),
  ('entretien', 'assez_bon', 1.00, 'Assez bon', 'Art. 324 P annexe III CGI'),
  ('entretien', 'passable',  0.90, 'Passable',  'Art. 324 P annexe III CGI'),
  ('entretien', 'mediocre',  0.80, 'Médiocre',  'Art. 324 P annexe III CGI')
ON CONFLICT (groupe, code) DO NOTHING;

-- Situation générale (Art. 324 Q CGI)
INSERT INTO vlc_parametres_calcul (groupe, code, valeur, libelle, source_legale) VALUES
  ('situation_generale', 'tres_bonne', 0.10,  'Très bonne', 'Art. 324 Q annexe III CGI'),
  ('situation_generale', 'bonne',      0.05,  'Bonne',      'Art. 324 Q annexe III CGI'),
  ('situation_generale', 'normale',    0.00,  'Normale',    'Art. 324 Q annexe III CGI'),
  ('situation_generale', 'mediocre',   -0.05, 'Médiocre',   'Art. 324 Q annexe III CGI'),
  ('situation_generale', 'mauvaise',   -0.10, 'Mauvaise',   'Art. 324 Q annexe III CGI')
ON CONFLICT (groupe, code) DO NOTHING;

-- Situation particulière (Art. 324 R CGI)
INSERT INTO vlc_parametres_calcul (groupe, code, valeur, libelle, source_legale) VALUES
  ('situation_particuliere', 'tres_favorable',    0.10,  'Très favorable',    'Art. 324 R annexe III CGI'),
  ('situation_particuliere', 'favorable',         0.05,  'Favorable',         'Art. 324 R annexe III CGI'),
  ('situation_particuliere', 'normale',           0.00,  'Normale',           'Art. 324 R annexe III CGI'),
  ('situation_particuliere', 'defavorable',       -0.05, 'Défavorable',       'Art. 324 R annexe III CGI'),
  ('situation_particuliere', 'tres_defavorable',  -0.10, 'Très défavorable',  'Art. 324 R annexe III CGI')
ON CONFLICT (groupe, code) DO NOTHING;

-- Dépendances incorporées — Zone standard < 100 000 hab (Art. 324 N + BOFiP §270-280)
INSERT INTO vlc_parametres_calcul (groupe, code, valeur, libelle, source_legale) VALUES
  ('dependances_standard', 'caves',             0.20, 'Caves',             'Art. 324 N annexe III CGI + BOFiP §270'),
  ('dependances_standard', 'greniers',          0.20, 'Greniers',          'Art. 324 N annexe III CGI + BOFiP §270'),
  ('dependances_standard', 'terrasses',         0.20, 'Terrasses',         'Art. 324 N annexe III CGI + BOFiP §270'),
  ('dependances_standard', 'balcons',           0.40, 'Balcons',           'Art. 324 N annexe III CGI + BOFiP §270'),
  ('dependances_standard', 'garages_attenants', 0.60, 'Garages attenants', 'Art. 324 N annexe III CGI + BOFiP §270'),
  ('dependances_standard', 'remises',           0.20, 'Remises',           'Art. 324 N annexe III CGI + BOFiP §270'),
  ('dependances_standard', 'buanderies',        0.60, 'Buanderies',        'Art. 324 N annexe III CGI + BOFiP §270'),
  ('dependances_standard', 'veranda',           0.40, 'Véranda non chauffée', 'BOFiP IF-TFB-20-10-20-50 §270')
ON CONFLICT (groupe, code) DO NOTHING;

-- Dépendances incorporées — Grandes agglomérations ≥ 100 000 hab
INSERT INTO vlc_parametres_calcul (groupe, code, valeur, libelle, source_legale) VALUES
  ('dependances_grandes_villes', 'caves',             0.40, 'Caves',             'BOFiP grandes villes §280'),
  ('dependances_grandes_villes', 'greniers',          0.40, 'Greniers',          'BOFiP grandes villes §280'),
  ('dependances_grandes_villes', 'terrasses',         0.50, 'Terrasses',         'BOFiP grandes villes §280'),
  ('dependances_grandes_villes', 'balcons',           0.60, 'Balcons',           'BOFiP grandes villes §280'),
  ('dependances_grandes_villes', 'garages_attenants', 0.60, 'Garages attenants', 'BOFiP grandes villes §280'),
  ('dependances_grandes_villes', 'remises',           0.40, 'Remises',           'BOFiP grandes villes §280'),
  ('dependances_grandes_villes', 'buanderies',        0.60, 'Buanderies',        'BOFiP grandes villes §280'),
  ('dependances_grandes_villes', 'veranda',           0.60, 'Véranda non chauffée', 'BOFiP IF-TFB-20-10-20-50 §270')
ON CONFLICT (groupe, code) DO NOTHING;

-- Dépendances isolées (Art. 324 D + BOFiP IF-TFB-20-10-20-50)
INSERT INTO vlc_parametres_calcul (groupe, code, valeur, libelle, source_legale) VALUES
  ('dependances_isolees', 'garage_detache',            0.60, 'Garage détaché',               'Art. 324 D annexe III CGI'),
  ('dependances_isolees', 'abri_jardin',               0.40, 'Abri de jardin',               'Art. 324 D annexe III CGI'),
  ('dependances_isolees', 'cave_isolee',               0.40, 'Cave séparée',                 'BOFiP IF-TFB-20-10-20-50'),
  ('dependances_isolees', 'cellier_isole',             0.40, 'Cellier séparé',               'BOFiP IF-TFB-20-10-20-50'),
  ('dependances_isolees', 'buanderie_isolee',          0.60, 'Buanderie séparée',            'BOFiP IF-TFB-20-10-20-50'),
  ('dependances_isolees', 'terrasse_isolee_standard',  0.20, 'Terrasse isolée (std)',        'BOFiP IF-TFB-20-10-20-50'),
  ('dependances_isolees', 'terrasse_isolee_grande_agglo', 0.50, 'Terrasse isolée (grande agglo)', 'BOFiP IF-TFB-20-10-20-50'),
  ('dependances_isolees', 'autres',                   0.40, 'Autres dépendances (défaut)',   'BOFiP IF-TFB-20-10-20-50')
ON CONFLICT (groupe, code) DO NOTHING;

-- Équivalences superficielles / éléments de confort (Art. 324 O CGI)
INSERT INTO vlc_parametres_calcul (groupe, code, valeur, libelle, source_legale) VALUES
  ('equivalences_superficielles', 'eau_courante', 4, 'Eau courante (par logement)',  'Art. 324 O annexe III CGI'),
  ('equivalences_superficielles', 'gaz',          2, 'Gaz (par logement)',           'Art. 324 O annexe III CGI'),
  ('equivalences_superficielles', 'electricite',  2, 'Électricité (par logement)',   'Art. 324 O annexe III CGI'),
  ('equivalences_superficielles', 'tout_a_legout',3, 'Tout-à-l''égout (par logement)', 'Art. 324 O annexe III CGI'),
  ('equivalences_superficielles', 'vide_ordures', 2, 'Vide-ordures (par logement)', 'Art. 324 O annexe III CGI - IDL 2025-19-106-2'),
  ('equivalences_superficielles', 'ascenseur',    2, 'Ascenseur (par logement desservi)', 'BOFiP IF-TFB-20-10-20-50'),
  ('equivalences_superficielles', 'baignoire',    5, 'Baignoire (par équipement)',   'Art. 324 O annexe III CGI'),
  ('equivalences_superficielles', 'douche',       4, 'Douche (par équipement)',      'Art. 324 O annexe III CGI'),
  ('equivalences_superficielles', 'lavabo',       3, 'Lavabo (par équipement)',      'Art. 324 O annexe III CGI'),
  ('equivalences_superficielles', 'wc',           3, 'WC (par équipement)',          'Art. 324 O annexe III CGI'),
  ('equivalences_superficielles', 'chauffage',    2, 'Chauffage (par pièce chauffée)', 'Art. 324 O annexe III CGI')
ON CONFLICT (groupe, code) DO NOTHING;

-- Frais de gestion (Art. 1641 CGI)
INSERT INTO vlc_parametres_calcul (groupe, code, valeur, libelle, source_legale) VALUES
  ('frais_gestion', 'communal',        0.03, 'Taxe communale (3%)',                    'Art. 1641 I-A CGI'),
  ('frais_gestion', 'intercommunal',   0.03, 'Taxe intercommunale EPCI (3%)',          'Art. 1641 I-A CGI'),
  ('frais_gestion', 'gemapi',          0.03, 'GEMAPI (3%)',                            'Art. 1641 I-A CGI'),
  ('frais_gestion', 'teom_incitative', 0.03, 'TEOM avec part incitative (3%)',         'Art. 1641 I-A CGI'),
  ('frais_gestion', 'teom_standard',   0.08, 'TEOM standard sans part incitative (8%)', 'Art. 1641 I-B CGI'),
  ('frais_gestion', 'tse',             0.09, 'Taxe Spéciale d''Équipement (9%)',       'Art. 1641 I-C CGI')
ON CONFLICT (groupe, code) DO NOTHING;

-- Tarifs piscines (nomenclature spéciale)
INSERT INTO vlc_parametres_calcul (groupe, code, valeur, libelle, source_legale) VALUES
  ('tarifs_piscines', 'AA', 6.00, 'Très grand luxe (€/m²)', 'Nomenclature piscines CGI'),
  ('tarifs_piscines', 'A',  5.00, 'Grand luxe (€/m²)',      'Nomenclature piscines CGI'),
  ('tarifs_piscines', 'B',  4.00, 'Confortable (€/m²)',     'Nomenclature piscines CGI'),
  ('tarifs_piscines', 'C',  3.00, 'Ordinaire (€/m²)',       'Nomenclature piscines CGI'),
  ('tarifs_piscines', 'D',  2.00, 'Économique (€/m²)',      'Nomenclature piscines CGI')
ON CONFLICT (groupe, code) DO NOTHING;

-- Catégories d'habitation — tarifs de référence (Art. 324 H CGI)
INSERT INTO vlc_parametres_calcul (groupe, code, valeur, libelle, source_legale) VALUES
  ('categories_habitation', '1', 15.50, 'Grand luxe (€/m²)',       'Art. 324 H annexe III CGI'),
  ('categories_habitation', '2', 13.00, 'Luxe (€/m²)',             'Art. 324 H annexe III CGI'),
  ('categories_habitation', '3', 10.50, 'Très confortable (€/m²)', 'Art. 324 H annexe III CGI'),
  ('categories_habitation', '4',  8.50, 'Confortable (€/m²)',      'Art. 324 H annexe III CGI'),
  ('categories_habitation', '5',  7.00, 'Assez confortable (€/m²)','Art. 324 H annexe III CGI'),
  ('categories_habitation', '6',  5.50, 'Ordinaire (€/m²)',        'Art. 324 H annexe III CGI'),
  ('categories_habitation', '7',  4.00, 'Médiocre (€/m²)',         'Art. 324 H annexe III CGI'),
  ('categories_habitation', '8',  3.00, 'Très médiocre (€/m²)',    'Art. 324 H annexe III CGI')
ON CONFLICT (groupe, code) DO NOTHING;

-- Coefficients d'importance — MAISONS INDIVIDUELLES (Art. 324 O CGI)
-- code = catN_trancheM où N=catégorie (1-8), M=tranche (1=première, 2=intermédiaire, 3=au-delà)
INSERT INTO vlc_parametres_calcul (groupe, code, valeur, libelle, source_legale) VALUES
  ('importance_maisons', 'cat1_tranche1', 3.00, 'Cat.1 ≤20m²',      'Art. 324 O annexe III CGI'),
  ('importance_maisons', 'cat1_tranche2', 0.90, 'Cat.1 21→400m²',   'Art. 324 O annexe III CGI'),
  ('importance_maisons', 'cat1_tranche3', 0.75, 'Cat.1 >400m²',     'Art. 324 O annexe III CGI'),
  ('importance_maisons', 'cat2_tranche1', 2.50, 'Cat.2 ≤20m²',      'Art. 324 O annexe III CGI'),
  ('importance_maisons', 'cat2_tranche2', 0.90, 'Cat.2 21→320m²',   'Art. 324 O annexe III CGI'),
  ('importance_maisons', 'cat2_tranche3', 0.75, 'Cat.2 >320m²',     'Art. 324 O annexe III CGI'),
  ('importance_maisons', 'cat3_tranche1', 2.10, 'Cat.3 ≤20m²',      'Art. 324 O annexe III CGI'),
  ('importance_maisons', 'cat3_tranche2', 0.90, 'Cat.3 21→240m²',   'Art. 324 O annexe III CGI'),
  ('importance_maisons', 'cat3_tranche3', 0.75, 'Cat.3 >240m²',     'Art. 324 O annexe III CGI'),
  ('importance_maisons', 'cat4_tranche1', 1.70, 'Cat.4 ≤20m²',      'Art. 324 O annexe III CGI'),
  ('importance_maisons', 'cat4_tranche2', 0.90, 'Cat.4 21→160m²',   'Art. 324 O annexe III CGI'),
  ('importance_maisons', 'cat4_tranche3', 0.75, 'Cat.4 >160m²',     'Art. 324 O annexe III CGI'),
  ('importance_maisons', 'cat5_tranche1', 1.45, 'Cat.5 ≤20m²',      'Art. 324 O annexe III CGI'),
  ('importance_maisons', 'cat5_tranche2', 0.90, 'Cat.5 21→110m²',   'Art. 324 O annexe III CGI'),
  ('importance_maisons', 'cat5_tranche3', 0.75, 'Cat.5 >110m²',     'Art. 324 O annexe III CGI'),
  ('importance_maisons', 'cat6_tranche1', 1.30, 'Cat.6 ≤20m²',      'Art. 324 O annexe III CGI'),
  ('importance_maisons', 'cat6_tranche2', 0.90, 'Cat.6 21→80m²',    'Art. 324 O annexe III CGI'),
  ('importance_maisons', 'cat6_tranche3', 0.75, 'Cat.6 >80m²',      'Art. 324 O annexe III CGI'),
  ('importance_maisons', 'cat7_tranche1', 1.20, 'Cat.7 ≤20m²',      'Art. 324 O annexe III CGI'),
  ('importance_maisons', 'cat7_tranche2', 0.90, 'Cat.7 21→60m²',    'Art. 324 O annexe III CGI'),
  ('importance_maisons', 'cat7_tranche3', 0.75, 'Cat.7 >60m²',      'Art. 324 O annexe III CGI'),
  ('importance_maisons', 'cat8_tranche1', 1.10, 'Cat.8 ≤20m²',      'Art. 324 O annexe III CGI'),
  ('importance_maisons', 'cat8_tranche2', 0.90, 'Cat.8 21→40m²',    'Art. 324 O annexe III CGI'),
  ('importance_maisons', 'cat8_tranche3', 0.75, 'Cat.8 >40m²',      'Art. 324 O annexe III CGI')
ON CONFLICT (groupe, code) DO NOTHING;

-- Coefficients d'importance — LOCAUX COLLECTIFS / APPARTEMENTS (Art. 324 O CGI)
INSERT INTO vlc_parametres_calcul (groupe, code, valeur, libelle, source_legale) VALUES
  ('importance_collectifs', 'cat1_tranche1', 2.60, 'Cat.1 ≤20m²',      'Art. 324 O annexe III CGI'),
  ('importance_collectifs', 'cat1_tranche2', 0.90, 'Cat.1 21→350m²',   'Art. 324 O annexe III CGI'),
  ('importance_collectifs', 'cat1_tranche3', 0.75, 'Cat.1 >350m²',     'Art. 324 O annexe III CGI'),
  ('importance_collectifs', 'cat2_tranche1', 2.20, 'Cat.2 ≤20m²',      'Art. 324 O annexe III CGI'),
  ('importance_collectifs', 'cat2_tranche2', 0.90, 'Cat.2 21→260m²',   'Art. 324 O annexe III CGI'),
  ('importance_collectifs', 'cat2_tranche3', 0.75, 'Cat.2 >260m²',     'Art. 324 O annexe III CGI'),
  ('importance_collectifs', 'cat3_tranche1', 1.90, 'Cat.3 ≤20m²',      'Art. 324 O annexe III CGI'),
  ('importance_collectifs', 'cat3_tranche2', 0.90, 'Cat.3 21→200m²',   'Art. 324 O annexe III CGI'),
  ('importance_collectifs', 'cat3_tranche3', 0.75, 'Cat.3 >200m²',     'Art. 324 O annexe III CGI'),
  ('importance_collectifs', 'cat4_tranche1', 1.60, 'Cat.4 ≤20m²',      'Art. 324 O annexe III CGI'),
  ('importance_collectifs', 'cat4_tranche2', 0.90, 'Cat.4 21→140m²',   'Art. 324 O annexe III CGI'),
  ('importance_collectifs', 'cat4_tranche3', 0.75, 'Cat.4 >140m²',     'Art. 324 O annexe III CGI'),
  ('importance_collectifs', 'cat5_tranche1', 1.35, 'Cat.5 ≤20m²',      'Art. 324 O annexe III CGI'),
  ('importance_collectifs', 'cat5_tranche2', 0.90, 'Cat.5 21→90m²',    'Art. 324 O annexe III CGI'),
  ('importance_collectifs', 'cat5_tranche3', 0.75, 'Cat.5 >90m²',      'Art. 324 O annexe III CGI'),
  ('importance_collectifs', 'cat6_tranche1', 1.25, 'Cat.6 ≤20m²',      'Art. 324 O annexe III CGI'),
  ('importance_collectifs', 'cat6_tranche2', 0.90, 'Cat.6 21→70m²',    'Art. 324 O annexe III CGI'),
  ('importance_collectifs', 'cat6_tranche3', 0.75, 'Cat.6 >70m²',      'Art. 324 O annexe III CGI'),
  ('importance_collectifs', 'cat7_tranche1', 1.15, 'Cat.7 ≤20m²',      'Art. 324 O annexe III CGI'),
  ('importance_collectifs', 'cat7_tranche2', 0.90, 'Cat.7 21→50m²',    'Art. 324 O annexe III CGI'),
  ('importance_collectifs', 'cat7_tranche3', 0.75, 'Cat.7 >50m²',      'Art. 324 O annexe III CGI'),
  ('importance_collectifs', 'cat8_tranche1', 1.05, 'Cat.8 ≤20m²',      'Art. 324 O annexe III CGI'),
  ('importance_collectifs', 'cat8_tranche2', 0.90, 'Cat.8 21→30m²',    'Art. 324 O annexe III CGI'),
  ('importance_collectifs', 'cat8_tranche3', 0.75, 'Cat.8 >30m²',      'Art. 324 O annexe III CGI')
ON CONFLICT (groupe, code) DO NOTHING;

-- Valeurs uniques diverses
INSERT INTO vlc_parametres_calcul (groupe, code, valeur, libelle, source_legale) VALUES
  ('valeurs_uniques', 'abattement_forfaitaire',    0.50, 'Abattement forfaitaire 50%',          'Art. 1388 CGI'),
  ('valeurs_uniques', 'coef_surface_mansardee',    0.80, 'Surface mansardée (hauteur < 1.80m)', 'BOFiP IF-TFB-20-10-20-50 §160'),
  ('valeurs_uniques', 'coef_piscine_chauffee',     1.25, 'Majoration piscine chauffée',         'Nomenclature piscines CGI'),
  ('valeurs_uniques', 'plafond_situation_isolees', 0.05, 'Plafond situation dépendances isolées', 'BOFiP IF-TFB-20-10-20-50 §380')
ON CONFLICT (groupe, code) DO NOTHING;
