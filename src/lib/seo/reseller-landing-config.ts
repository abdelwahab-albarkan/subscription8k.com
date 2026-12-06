import { SupportedLanguageCode } from "@/lib/europe-config";

export interface ResellerLandingLocale {
  path: string;
  countryCode: string;
  languageCode: SupportedLanguageCode;
  hreflang: string;
  h1: string;
  title: string;
  metaDescription: string;
  intro: string;
  h2Model: string;
  modelBody: string;
  h2Compatibility: string;
  compatBody: string;
  h2Compliance: string;
  complianceBody: string;
  ctaLabel: string;
}

export const RESELLER_LANDING_PAGES: ResellerLandingLocale[] = [
  {
    path: "/de/iptv-reseller-panel",
    countryCode: "de",
    languageCode: "de",
    hreflang: "de-DE",
    h1: "IPTV Reseller Panel Deutschland — Credits & Partner-Zugang",
    title: "IPTV Reseller Panel Deutschland | EuroStream IPTV",
    metaDescription:
      "Starten Sie Ihr IPTV-Reseller-Geschäft in Deutschland mit flexiblen Credit-Paketen, Kompatibilität für IPTV Smarters, TiviMate & Smart TVs.",
    intro:
      "EuroStream bietet deutschen Partnern ein strukturiertes IPTV-Reseller-Panel zur Verwaltung von Kundenlinien, Verlängerungen und Testzugängen ohne Einrichtungsgebühr.",
    h2Model: "Credit-basiertes Reseller-Modell für Deutschland",
    modelBody:
      "Verwalten Sie Credits flexibel ohne Verfallsdatum (sofern vom konfigurierten Anbieter vorgesehen) und rechnen Sie Kundenlinien erst bei Aktivierung ab. Konkrete Provider- und Preisangaben werden transparent durch den Administrator gepflegt.",
    h2Compatibility: "Kompatible IPTV-Apps & Deutsche Netze",
    compatBody:
      "Optimiert für Haushalte bei Deutsche Telekom, Vodafone und 1&1 über DE-CIX Frankfurt sowie gängige Player wie IPTV Smarters Pro, TiviMate, IBO Player, Smart IPTV und Apple TV 4K.",
    h2Compliance: "Lizenzierte Verbreitung & Bestellprüfung",
    complianceBody:
      "Bestellungen werden im Status PENDING_REVIEW geprüft, damit unser Onboarding-Team vor Zahlungseingang einen Testabgleich und die passende Marktausrichtung für Deutschland koordiniert.",
    ctaLabel: "Reseller-Pakete ansehen",
  },
  {
    path: "/fr/panneau-revendeur-iptv",
    countryCode: "fr",
    languageCode: "fr",
    hreflang: "fr-FR",
    h1: "Panneau Revendeur IPTV France — Crédits & Gestion Clients",
    title: "Panneau Revendeur IPTV France | EuroStream IPTV",
    metaDescription:
      "Développez votre activité de revendeur IPTV en France avec gestion de crédits, compatibilité IPTV Smarters Pro, TiviMate, Samsung et LG.",
    intro:
      "Pilotez vos lignes clients, renouvellements et tests d'évaluation en France depuis un panneau revendeur centralisé compatible avec les réseaux fibre Orange, Free, SFR et Bouygues.",
    h2Model: "Fonctionnement par crédits sans frais d'installation",
    modelBody:
      "Les crédits grossistes sont déduits uniquement lors de l'activation ou du renouvellement d'un abonnement. Les tarifs exacts et fournisseurs agréés sont configurables dans notre catalogue.",
    h2Compatibility: "Applications IPTV & Box Fibre en France",
    compatBody:
      "Compatible avec IPTV Smarters Pro, TiviMate, IBO Player Pro, Smart IPTV, Apple TV 4K, Samsung Tizen, LG webOS et Fire TV Stick via identifiants Xtream Codes ou M3U.",
    h2Compliance: "Validation de commande & conformité ARCOM / UE",
    complianceBody:
      "Chaque demande passe par une vérification manuelle avant facturation afin de valider la couverture territoriale et la qualité sur les nœuds France-IX Paris.",
    ctaLabel: "Explorer les panneaux revendeur",
  },
  {
    path: "/es/panel-revendedor-iptv",
    countryCode: "es",
    languageCode: "es",
    hreflang: "es-ES",
    h1: "Panel Revendedor IPTV España — Créditos y Gestión de Líneas",
    title: "Panel Revendedor IPTV España | EuroStream IPTV",
    metaDescription:
      "Inicia tu negocio de revendedor IPTV en España con gestión de créditos, soporte para IPTV Smarters Pro, TiviMate, IBO Player y Smart TV.",
    intro:
      "Centraliza altas, renovaciones y pruebas de evaluación para hogares con fibra en España (Movistar, DIGI, Orange, Vodafone) mediante un panel de revendedor transparente.",
    h2Model: "Sistema de créditos mayoristas sin cuotas de alta",
    modelBody:
      "Adquiere paquetes de créditos configurados en catálogo para gestionar líneas de clientes a tu ritmo. Los precios y proveedores concretos se muestran sin datos inventados.",
    h2Compatibility: "Apps IPTV compatibles en Smart TV y TV Box",
    compatBody:
      "Listo para IPTV Smarters Pro, TiviMate, IBO Player, Smart IPTV, LG webOS, Samsung Tizen, Fire TV Stick y Android TV mediante API Xtream Codes y listas M3U + EPG.",
    h2Compliance: "Proceso de pedido documentado y derechos UE",
    complianceBody:
      "Todas las solicitudes entran en revisión para coordinar pruebas previas antes del pago y asegurar el cumplimiento de derechos territoriales.",
    ctaLabel: "Ver paneles disponibles",
  },
  {
    path: "/it/pannello-rivenditore-iptv",
    countryCode: "it",
    languageCode: "it",
    hreflang: "it-IT",
    h1: "Pannello Rivenditore IPTV Italia — Crediti & Gestione Clienti",
    title: "Pannello Rivenditore IPTV Italia | EuroStream IPTV",
    metaDescription:
      "Avvia la tua attività di rivenditore IPTV in Italia con gestione crediti, compatibilità IPTV Smarters, TiviMate, Samsung Tizen e LG webOS.",
    intro:
      "Gestisci attivazioni, rinnovi e test preliminari per clienti su rete TIM, Fastweb, Vodafone e Iliad in Italia tramite un pannello rivenditore ordinato e trasparente.",
    h2Model: "Modello a crediti senza costi di attivazione",
    modelBody:
      "I crediti vengono scalati solo alla creazione o al rinnovo delle linee. Prezzi ufficiali e fornitori autorizzati sono configurati dall'amministratore nel catalogo commerciale.",
    h2Compatibility: "Player IPTV e Dispositivi Supportati",
    compatBody:
      "Supporto completo per IPTV Smarters Pro, TiviMate, IBO Player, Smart IPTV, Apple TV 4K, Samsung, LG e Android TV con instradamento su MIX Milano e NaMeX Roma.",
    h2Compliance: "Revisione ordini e distribuzione autorizzata",
    complianceBody:
      "Ogni richiesta di pannello viene esaminata dal nostro team commerciale per coordinare la verifica tecnica prima della fatturazione.",
    ctaLabel: "Scopri i pannelli rivenditore",
  },
  {
    path: "/en/iptv-reseller-panel",
    countryCode: "gb",
    languageCode: "en",
    hreflang: "en-GB",
    h1: "European IPTV Reseller Panel — Wholesale Credits & Onboarding",
    title: "European IPTV Reseller Panel | EuroStream IPTV",
    metaDescription:
      "Launch an IPTV reseller store across Europe with credit-based panels, Xtream Codes & M3U support, and Smart TV compatibility across 16 EU markets.",
    intro:
      "EuroStream equips UK, Irish, Nordic, and pan-European resellers with a clean wholesale panel workflow, documented order review, and compatibility across leading IPTV players.",
    h2Model: "Credit-Based Reseller Workflow Without Setup Fees",
    modelBody:
      "Purchase configured wholesale credit bundles and deduct credits only when provisioning or renewing client lines. Exact provider identities and prices are managed transparently by the store administrator.",
    h2Compatibility: "Compatible IPTV Apps & Living-Room Hardware",
    compatBody:
      "Works seamlessly across IPTV Smarters Pro, TiviMate, IBO Player Pro, Smart IPTV (SIPTV), Samsung Tizen, LG webOS, Apple TV 4K, Amazon Fire TV, Nvidia Shield, and Roku.",
    h2Compliance: "Manual Order Review & EU Regulation 2017/1128",
    complianceBody:
      "Orders enter PENDING_REVIEW so our partner desk coordinates evaluation testing and confirms regional distribution fit prior to payment.",
    ctaLabel: "Explore Reseller Panels",
  },
  {
    path: "/nl/iptv-reseller-panel",
    countryCode: "nl",
    languageCode: "nl",
    hreflang: "nl-NL",
    h1: "IPTV Reseller Panel Nederland — Credits & Smart TV Beheer",
    title: "IPTV Reseller Panel Nederland | EuroStream IPTV",
    metaDescription:
      "Start als IPTV reseller in Nederland en België met overzichtelijk creditbeheer en ondersteuning voor IPTV Smarters, TiviMate, IBO Player en LG webOS.",
    intro:
      "Beheer klantlijnen, verlengingen en testaanvragen voor huishoudens op KPN Glasvezel, Ziggo en Odido vanuit één centraal IPTV reseller dashboard.",
    h2Model: "Transparant creditsysteem zonder opstartkosten",
    modelBody:
      "Credits worden pas verbruikt bij activatie of verlenging. Actuele groothandelsprijzen en aanbieders worden rechtstreeks door de beheerder ingesteld.",
    h2Compatibility: "Ondersteunde IPTV-spelers & AMS-IX peering",
    compatBody:
      "Compatibel met IPTV Smarters Pro, TiviMate, IBO Player, Smart IPTV, LG webOS, Samsung Tizen en Apple TV 4K via directe AMS-IX-routering.",
    h2Compliance: "Beoordeling vóór betaling & EU-portabiliteit",
    complianceBody:
      "Elke bestelling doorloopt een gecontroleerde intake zodat u vooraf een testevaluatie kunt afstemmen met ons partnerteam.",
    ctaLabel: "Bekijk Reseller Panels",
  },
  {
    path: "/pt/painel-revendedor-iptv",
    countryCode: "pt",
    languageCode: "pt",
    hreflang: "pt-PT",
    h1: "Painel Revendedor IPTV Portugal — Créditos e Gestão de Clientes",
    title: "Painel Revendedor IPTV Portugal | EuroStream IPTV",
    metaDescription:
      "Inicie a revenda de IPTV em Portugal com gestão de créditos, compatibilidade IPTV Smarters Pro, TiviMate, Smart TV Samsung e LG.",
    intro:
      "Organize linhas de clientes, renovações e testes de avaliação para redes MEO, NOS e Vodafone em Portugal num painel centralizado.",
    h2Model: "Modelo por créditos sem taxas de adesão",
    modelBody:
      "Os créditos grossistas são deduzidos apenas na ativação ou renovação de linhas, com preços e fornecedores configurados com transparência no catálogo.",
    h2Compatibility: "Aplicações e Dispositivos Compatíveis",
    compatBody:
      "Funciona com IPTV Smarters Pro, TiviMate, IBO Player, Smart IPTV, Android TV, Apple TV e Smart TVs via Xtream Codes e M3U.",
    h2Compliance: "Processo de encomenda verificado",
    complianceBody:
      "Todos os pedidos entram em revisão para coordenação de teste antes da confirmação final de pagamento.",
    ctaLabel: "Ver Painéis de Revenda",
  },
  {
    path: "/pl/panel-resellera-iptv",
    countryCode: "pl",
    languageCode: "pl",
    hreflang: "pl-PL",
    h1: "Panel Resellera IPTV Polska — Kredyty i Zarządzanie Liniami",
    title: "Panel Resellera IPTV Polska | EuroStream IPTV",
    metaDescription:
      "Rozwiń sprzedaż IPTV w Polsce z panelem opartym na kredytach, wsparciem IPTV Smarters Pro, TiviMate, IBO Player oraz Smart TV Samsung i LG.",
    intro:
      "Zarządzaj kontami klientów, przedłużeniami i testami w sieciach Orange Światłowód, Play, Vectra i INEA z jednego panelu partnerskiego.",
    h2Model: "System kredytów bez opłat startowych",
    modelBody:
      "Kredyty rozliczane są przy aktywacji lub odnowieniu linii, a dokładne stawki i dostawcy konfigurowani są w panelu administratora.",
    h2Compatibility: "Obsługiwane aplikacje IPTV i urządzenia",
    compatBody:
      "Pełna zgodność z IPTV Smarters Pro, TiviMate, IBO Player, Smart IPTV, Samsung Tizen, LG webOS oraz Android TV przez PLIX Warszawa.",
    h2Compliance: "Weryfikacja zamówienia przed płatnością",
    complianceBody:
      "Każde zgłoszenie zamówienia trafia do weryfikacji i koordynacji testu przed finalizacją rozliczenia.",
    ctaLabel: "Zobacz Panele Resellera",
  },
];

export function findResellerLanding(countryOrLang: string, slug: string): ResellerLandingLocale | undefined {
  const full = `/${countryOrLang.toLowerCase()}/${slug.toLowerCase()}`;
  return RESELLER_LANDING_PAGES.find((r) => r.path === full);
}
