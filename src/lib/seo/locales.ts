import { SupportedLanguageCode } from "@/lib/europe-config";

export interface LocaleStrings {
  homeLabel: string;
  navFeatures: string;
  navPricing: string;
  navDevices: string;
  navApps: string;
  navGuides: string;
  navFaq: string;
  navBlog: string;
  navContact: string;
  ctaStart: string;
  ctaPlans: string;
  rightsBadge: string;
  sectionOverviewHeading: (topic: string, country: string) => string;
  sectionNetworkHeading: (country: string, isp: string) => string;
  sectionChecklistHeading: (topic: string) => string;
  sectionSpecsHeading: (specCode: string) => string;
  sectionComplianceHeading: (country: string) => string;
  faqHeading: (country: string) => string;
  relatedHeading: string;
  tableHeaders: [string, string, string, string];
  metaSuffix: string;
  introTemplate: (args: {
    topicTitle: string;
    countryNative: string;
    ispList: string;
    deviceList: string;
    priceFrom: string;
    techFocus: string;
    localContext: string;
  }) => string;
  overviewParagraph: (args: {
    countryNative: string;
    techFocus: string;
    bitrate: string;
    codecs: string;
    latency: string;
    localContext: string;
  }) => string;
  networkParagraph: (args: {
    countryNative: string;
    ispList: string;
    deviceList: string;
    highlights: string[];
    bitrate: string;
  }) => string;
  complianceParagraph: (args: {
    countryNative: string;
    rightsSummary: string;
    priceFrom: string;
    currency: string;
  }) => string;
  faqsBuilder: (args: {
    topicTitle: string;
    countryNative: string;
    ispPrimary: string;
    devicePrimary: string;
    priceFrom: string;
    bitrate: string;
    rightsSummary: string;
  }) => Array<{ question: string; answer: string }>;
}

export const LOCALE_STRINGS: Record<SupportedLanguageCode, LocaleStrings> = {
  de: {
    homeLabel: "Startseite",
    navFeatures: "Funktionen",
    navPricing: "Preise",
    navDevices: "Geräte",
    navApps: "Apps",
    navGuides: "Anleitungen",
    navFaq: "FAQ",
    navBlog: "Magazin",
    navContact: "Kontakt",
    ctaStart: "Tarife ansehen",
    ctaPlans: "Geräte prüfen",
    rightsBadge: "Lizenziertes EU-Streaming",
    sectionOverviewHeading: (topic, country) => `Technischer Überblick: ${topic} in ${country}`,
    sectionNetworkHeading: (country, isp) => `Netze, Router & Endgeräte für ${country} (${isp})`,
    sectionChecklistHeading: (topic) => `Schritt-für-Schritt-Praxischeckliste: ${topic}`,
    sectionSpecsHeading: (code) => `Technische Referenzwerte (${code})`,
    sectionComplianceHeading: (country) => `Lizenzrechte, Transparenz & Abrechnung für ${country}`,
    faqHeading: (country) => `Häufige Fragen für Nutzer in ${country}`,
    relatedHeading: "Weiterführende Ratgeber & Anleitungen",
    tableHeaders: ["Parameter", "Spezifikation", "Status", "Einsatzbereich"],
    metaSuffix: "Geprüfte EuroStream-Spezifikationen, lokale Netzoptimierung & transparente Konditionen.",
    introTemplate: (a) =>
      `${a.topicTitle} richtet sich gezielt an Haushalte in ${a.countryNative}, die über Anbieter wie ${a.ispList} auf Geräten wie ${a.deviceList} stabil streamen möchten. ${a.localContext} Ab ${a.priceFrom}/Monat bietet EuroStream eine lizenzierte Plattform mit ${a.techFocus}.`,
    overviewParagraph: (a) =>
      `Für eine unterbrechungsfreie Wiedergabe in ${a.countryNative} kombiniert EuroStream ${a.techFocus} mit modernen Codecs (${a.codecs}). Bei einer empfohlenen Bandbreite von ${a.bitrate} erreicht die Übertragung eine Ziel-Latenz von ${a.latency}. ${a.localContext} Dadurch bleiben Bildschärfe und 50fps-Bewegungsabläufe auch bei parallelen Downloads im Heimnetz stabil.`,
    networkParagraph: (a) =>
      `In ${a.countryNative} profitieren Haushalte bei ${a.ispList} von direkten europäischen Peering-Routen. Auf beliebten Endgeräten wie ${a.deviceList} passt sich das adaptive Bitraten-Profil automatisch zwischen 1080p und 4K UHD an, solange dauerhaft ${a.bitrate} anliegen. Regionale Besonderheiten: ${a.highlights.join("; ")}.`,
    complianceParagraph: (a) =>
      `${a.rightsSummary} Alle Tarife in ${a.countryNative} werden transparent in ${a.currency} ab ${a.priceFrom} pro Monat abgerechnet und sind monatlich kündbar. EuroStream verbreitet ausschließlich Sender und On-Demand-Inhalte mit gültigen Verbreitungsrechten für das jeweilige Territorium.`,
    faqsBuilder: (a) => [
      {
        question: `Welche Internetgeschwindigkeit benötigt ${a.topicTitle} in ${a.countryNative}?`,
        answer: `Für stabile 4K- und 50fps-Live-Wiedergabe empfehlen wir ${a.bitrate} über ${a.ispPrimary} oder vergleichbare Glasfaser-/Kabelanschlüsse.`,
      },
      {
        question: `Funktioniert EuroStream direkt auf ${a.devicePrimary} ohne Zusatzbox?`,
        answer: `Ja, die offizielle EuroStream-App steht für ${a.devicePrimary} und weitere zertifizierte Smart-TVs direkt im jeweiligen App-Store bereit.`,
      },
      {
        question: `Wie ist die Rechts- und Lizenzlage für Abonnenten in ${a.countryNative}?`,
        answer: `${a.rightsSummary} Die Abrechnung startet transparent ab ${a.priceFrom}/Monat ohne versteckte Hardware-Miete.`,
      },
    ],
  },
  fr: {
    homeLabel: "Accueil",
    navFeatures: "Fonctionnalités",
    navPricing: "Tarifs",
    navDevices: "Appareils",
    navApps: "Applications",
    navGuides: "Guides",
    navFaq: "FAQ",
    navBlog: "Blog",
    navContact: "Contact",
    ctaStart: "Voir les offres",
    ctaPlans: "Appareils compatibles",
    rightsBadge: "Streaming Européen Agréé",
    sectionOverviewHeading: (topic, country) => `Analyse technique : ${topic} en ${country}`,
    sectionNetworkHeading: (country, isp) => `Fibre, Box FAI & Équipements en ${country} (${isp})`,
    sectionChecklistHeading: (topic) => `Procédure de mise en service : ${topic}`,
    sectionSpecsHeading: (code) => `Spécifications de diffusion (${code})`,
    sectionComplianceHeading: (country) => `Droits de diffusion et facturation en ${country}`,
    faqHeading: (country) => `Questions fréquentes en ${country}`,
    relatedHeading: "Guides complémentaires recommandés",
    tableHeaders: ["Critère", "Spécification", "Statut", "Usage"],
    metaSuffix: "Spécifications techniques vérifiées, routage fibre local et tarification transparente.",
    introTemplate: (a) =>
      `${a.topicTitle} est conçu pour les foyers situés en ${a.countryNative} utilisant des opérateurs tels que ${a.ispList} sur ${a.deviceList}. ${a.localContext} À partir de ${a.priceFrom}/mois, EuroStream délivre un service légal axé sur : ${a.techFocus}.`,
    overviewParagraph: (a) =>
      `Pour garantir une diffusion fluide en ${a.countryNative}, notre architecture associe ${a.techFocus} aux codecs ${a.codecs}. Avec un débit conseillé de ${a.bitrate}, la latence cible reste autour de ${a.latency}. ${a.localContext} Les profils adaptatifs préservent la netteté des scènes rapides même aux heures de forte audience.`,
    networkParagraph: (a) =>
      `Sur les réseaux fibre de ${a.ispList} en ${a.countryNative}, le routage vers nos nœuds CDN européens réduit la gigue réseau. Les appareils ${a.deviceList} bénéficient d'une synchronisation automatique 50Hz/24Hz dès que la connexion atteint ${a.bitrate}. Atouts locaux : ${a.highlights.join(" ; ")}.`,
    complianceParagraph: (a) =>
      `${a.rightsSummary} Les abonnements destinés à ${a.countryNative} sont facturés en ${a.currency} dès ${a.priceFrom}/mois sans engagement annuel imposé. Seuls les flux audiovisuels disposant d'accords territoriaux valides sont proposés.`,
    faqsBuilder: (a) => [
      {
        question: `Quel débit fibre est recommandé pour ${a.topicTitle} en ${a.countryNative} ?`,
        answer: `Un débit stable de ${a.bitrate} chez ${a.ispPrimary} ou un autre opérateur local suffit pour la 4K HDR à 50 images par seconde.`,
      },
      {
        question: `L'application officielle fonctionne-t-elle sur ${a.devicePrimary} ?`,
        answer: `Oui, EuroStream est disponible sur la boutique officielle de ${a.devicePrimary} avec appairage par code QR en moins d'une minute.`,
      },
      {
        question: `Quelles garanties de licence s'appliquent en ${a.countryNative} ?`,
        answer: `${a.rightsSummary} L'offre débute à ${a.priceFrom}/mois avec résiliation en un clic.`,
      },
    ],
  },
  es: {
    homeLabel: "Inicio",
    navFeatures: "Funciones",
    navPricing: "Planes",
    navDevices: "Dispositivos",
    navApps: "Apps",
    navGuides: "Guías",
    navFaq: "FAQ",
    navBlog: "Blog",
    navContact: "Contacto",
    ctaStart: "Ver planes",
    ctaPlans: "Ver dispositivos",
    rightsBadge: "Streaming con Licencia UE",
    sectionOverviewHeading: (topic, country) => `Detalles técnicos: ${topic} en ${country}`,
    sectionNetworkHeading: (country, isp) => `Redes de fibra y dispositivos en ${country} (${isp})`,
    sectionChecklistHeading: (topic) => `Pasos recomendados para ${topic}`,
    sectionSpecsHeading: (code) => `Tabla de parámetros técnicos (${code})`,
    sectionComplianceHeading: (country) => `Licencias territoriales y tarifas en ${country}`,
    faqHeading: (country) => `Preguntas frecuentes en ${country}`,
    relatedHeading: "Guías y recursos relacionados",
    tableHeaders: ["Parámetro", "Especificación", "Estado", "Aplicación"],
    metaSuffix: "Especificaciones técnicas reales, optimización de fibra local y precios claros.",
    introTemplate: (a) =>
      `${a.topicTitle} está optimizado para hogares en ${a.countryNative} con conexiones de ${a.ispList} y pantallas como ${a.deviceList}. ${a.localContext} Desde ${a.priceFrom}/mes, EuroStream ofrece streaming autorizado basado en ${a.techFocus}.`,
    overviewParagraph: (a) =>
      `En ${a.countryNative}, la reproducción estable depende de combinar ${a.techFocus} con los códecs ${a.codecs}. Con una velocidad recomendada de ${a.bitrate}, el sistema mantiene una latencia objetivo de ${a.latency}. ${a.localContext} Esto evita pixelaciones durante retransmisiones deportivas o estrenos en 4K.`,
    networkParagraph: (a) =>
      `Los usuarios de ${a.ispList} en ${a.countryNative} acceden a nodos CDN de baja latencia pensados para ${a.deviceList}. Cuando la red doméstica sostiene ${a.bitrate}, la aplicación cambia de forma transparente a perfiles UHD HDR. Ventajas regionales: ${a.highlights.join("; ")}.`,
    complianceParagraph: (a) =>
      `${a.rightsSummary} Todas las suscripciones en ${a.countryNative} se muestran en ${a.currency} desde ${a.priceFrom} al mes con IVA incluido y cancelación flexible en cualquier momento.`,
    faqsBuilder: (a) => [
      {
        question: `¿Qué velocidad de fibra necesito para ${a.topicTitle} en ${a.countryNative}?`,
        answer: `Recomendamos contar con ${a.bitrate} estables mediante ${a.ispPrimary} o cable Ethernet para disfrutar de 4K a 50fps sin cortes.`,
      },
      {
        question: `¿Puedo instalar la app oficial en ${a.devicePrimary}?`,
        answer: `Sí, puedes descargar EuroStream directamente desde la tienda oficial de ${a.devicePrimary} y vincular tu cuenta con código QR.`,
      },
      {
        question: `¿El catálogo cumple con los derechos de emisión en ${a.countryNative}?`,
        answer: `${a.rightsSummary} Los planes parten desde ${a.priceFrom}/mes sin permanencia.`,
      },
    ],
  },
  it: {
    homeLabel: "Home",
    navFeatures: "Funzionalità",
    navPricing: "Prezzi",
    navDevices: "Dispositivi",
    navApps: "App",
    navGuides: "Guide",
    navFaq: "FAQ",
    navBlog: "Blog",
    navContact: "Contatti",
    ctaStart: "Scopri i piani",
    ctaPlans: "Dispositivi supportati",
    rightsBadge: "Streaming Autorizzato UE",
    sectionOverviewHeading: (topic, country) => `Panoramica tecnica: ${topic} in ${country}`,
    sectionNetworkHeading: (country, isp) => `Connettività fibra e dispositivi in ${country} (${isp})`,
    sectionChecklistHeading: (topic) => `Procedura operativa: ${topic}`,
    sectionSpecsHeading: (code) => `Specifiche tecniche di riferimento (${code})`,
    sectionComplianceHeading: (country) => `Diritti di distribuzione e fatturazione in ${country}`,
    faqHeading: (country) => `Domande frequenti per ${country}`,
    relatedHeading: "Guide e approfondimenti correlati",
    tableHeaders: ["Parametro", "Specifica", "Stato", "Utilizzo"],
    metaSuffix: "Specifiche verificate, instradamento su fibra locale e trasparenza contrattuale.",
    introTemplate: (a) =>
      `${a.topicTitle} è progettato per gli utenti in ${a.countryNative} collegati tramite operatori come ${a.ispList} su dispositivi ${a.deviceList}. ${a.localContext} A partire da ${a.priceFrom}/mese, EuroStream garantisce uno streaming conforme con ${a.techFocus}.`,
    overviewParagraph: (a) =>
      `Per ottenere una visione fluida in ${a.countryNative}, EuroStream integra ${a.techFocus} utilizzando codec ${a.codecs}. Con una banda consigliata di ${a.bitrate}, la latenza media si attesta intorno a ${a.latency}. ${a.localContext} Il bitrate adattivo protegge la qualità anche durante gli eventi live serali.`,
    networkParagraph: (a) =>
      `Sulle reti FTTH e FTTC di ${a.ispList} in ${a.countryNative}, il traffico viene instradato verso nodi edge europei dedicati a ${a.deviceList}. Con almeno ${a.bitrate} disponibili, la resa HDR rimane costante. Punti chiave locali: ${a.highlights.join("; ")}.`,
    complianceParagraph: (a) =>
      `${a.rightsSummary} I piani in ${a.countryNative} sono espressi in ${a.currency} da ${a.priceFrom} al mese senza vincoli annuali nascosti e con pieno rispetto dei diritti territoriali.`,
    faqsBuilder: (a) => [
      {
        question: `Quale banda internet serve per ${a.topicTitle} in ${a.countryNative}?`,
        answer: `Consigliamo ${a.bitrate} stabili su rete ${a.ispPrimary} o equivalente per mantenere la risoluzione 4K a 50fps.`,
      },
      {
        question: `EuroStream è compatibile nativamente con ${a.devicePrimary}?`,
        answer: `Certamente: l'applicazione ufficiale è scaricabile dallo store di ${a.devicePrimary} con attivazione tramite codice rapido.`,
      },
      {
        question: `Come vengono gestiti i diritti di trasmissione in ${a.countryNative}?`,
        answer: `${a.rightsSummary} I prezzi partono da ${a.priceFrom}/mese con disdetta flessibile.`,
      },
    ],
  },
  en: {
    homeLabel: "Home",
    navFeatures: "Features",
    navPricing: "Pricing",
    navDevices: "Devices",
    navApps: "Apps",
    navGuides: "Guides",
    navFaq: "FAQ",
    navBlog: "Blog",
    navContact: "Contact",
    ctaStart: "View Plans",
    ctaPlans: "Check Devices",
    rightsBadge: "Licensed European Streaming",
    sectionOverviewHeading: (topic, country) => `Technical Overview: ${topic} in ${country}`,
    sectionNetworkHeading: (country, isp) => `Broadband Networks & Hardware in ${country} (${isp})`,
    sectionChecklistHeading: (topic) => `Implementation Checklist for ${topic}`,
    sectionSpecsHeading: (code) => `Engineering Specifications (${code})`,
    sectionComplianceHeading: (country) => `Distribution Rights & Transparent Billing in ${country}`,
    faqHeading: (country) => `Frequently Asked Questions for ${country}`,
    relatedHeading: "Related Guides & Technical Resources",
    tableHeaders: ["Specification", "Target Value", "Verification", "Operational Context"],
    metaSuffix: "Verified technical specifications, regional ISP optimization, and transparent licensing.",
    introTemplate: (a) =>
      `${a.topicTitle} is tailored for viewers across ${a.countryNative} using broadband providers such as ${a.ispList} on hardware including ${a.deviceList}. ${a.localContext} Starting from ${a.priceFrom}/month, EuroStream delivers ${a.techFocus}.`,
    overviewParagraph: (a) =>
      `Delivering consistent playback across ${a.countryNative} requires pairing ${a.techFocus} with efficient video compression (${a.codecs}). At a recommended throughput of ${a.bitrate}, adaptive streaming maintains a target latency near ${a.latency}. ${a.localContext} Viewers retain sharp 50fps motion even when multiple household devices share the router.`,
    networkParagraph: (a) =>
      `Subscribers connected via ${a.ispList} in ${a.countryNative} benefit from regional European IXP peering directly to living-room devices such as ${a.deviceList}. Sustaining ${a.bitrate} unlocks automatic UHD HDR profiles without manual tweaking. Local advantages: ${a.highlights.join("; ")}.`,
    complianceParagraph: (a) =>
      `${a.rightsSummary} All subscriptions in ${a.countryNative} are billed transparently in ${a.currency} from ${a.priceFrom}/month with clear cancellation controls and strictly licensed content rights.`,
    faqsBuilder: (a) => [
      {
        question: `What broadband speed is recommended for ${a.topicTitle} in ${a.countryNative}?`,
        answer: `We recommend a steady ${a.bitrate} connection on ${a.ispPrimary} or an equivalent fibre/cable ISP for smooth 50fps playback.`,
      },
      {
        question: `Is there an official app for ${a.devicePrimary}?`,
        answer: `Yes. Download the verified EuroStream client directly from the official ${a.devicePrimary} app store and pair via QR code.`,
      },
      {
        question: `How are broadcast rights handled in ${a.countryNative}?`,
        answer: `${a.rightsSummary} Plans begin at ${a.priceFrom}/month with zero hardware lock-in.`,
      },
    ],
  },
  nl: {
    homeLabel: "Home",
    navFeatures: "Functies",
    navPricing: "Prijzen",
    navDevices: "Apparaten",
    navApps: "Apps",
    navGuides: "Handleidingen",
    navFaq: "FAQ",
    navBlog: "Blog",
    navContact: "Contact",
    ctaStart: "Bekijk pakketten",
    ctaPlans: "Ondersteunde apparaten",
    rightsBadge: "Gelicentieerde EU-Streaming",
    sectionOverviewHeading: (topic, country) => `Technisch overzicht: ${topic} in ${country}`,
    sectionNetworkHeading: (country, isp) => `Glasvezelnetwerken & Apparatuur in ${country} (${isp})`,
    sectionChecklistHeading: (topic) => `Stappenplan voor ${topic}`,
    sectionSpecsHeading: (code) => `Technische specificaties (${code})`,
    sectionComplianceHeading: (country) => `Uitzendrechten & transparante facturatie in ${country}`,
    faqHeading: (country) => `Veelgestelde vragen voor ${country}`,
    relatedHeading: "Gerelateerde gidsen & handleidingen",
    tableHeaders: ["Parameter", "Specificatie", "Status", "Toepassing"],
    metaSuffix: "Geverifieerde specificaties, lokale netwerkoptimalisatie en heldere voorwaarden.",
    introTemplate: (a) =>
      `${a.topicTitle} is afgestemd op huishoudens in ${a.countryNative} met providers als ${a.ispList} en schermen zoals ${a.deviceList}. ${a.localContext} Vanaf ${a.priceFrom}/maand biedt EuroStream een gelicentieerde dienst rond ${a.techFocus}.`,
    overviewParagraph: (a) =>
      `Voor stabiele weergave in ${a.countryNative} combineert EuroStream ${a.techFocus} met moderne codecs (${a.codecs}). Bij een aanbevolen bandbreedte van ${a.bitrate} blijft de richtlatentie rond ${a.latency}. ${a.localContext} Zo blijven live-uitzendingen scherp en vloeiend tijdens piekuren.`,
    networkParagraph: (a) =>
      `Via netwerken van ${a.ispList} in ${a.countryNative} zorgt directe Europese peering voor minimale pakketverlies op ${a.deviceList}. Zodra ${a.bitrate} beschikbaar is, schakelt de speler automatisch naar 4K HDR. Lokale voordelen: ${a.highlights.join("; ")}.`,
    complianceParagraph: (a) =>
      `${a.rightsSummary} Abonnementen in ${a.countryNative} worden helder afgerekend in ${a.currency} vanaf ${a.priceFrom} per maand en zijn maandelijks opzegbaar.`,
    faqsBuilder: (a) => [
      {
        question: `Welke internetsnelheid is nodig voor ${a.topicTitle} in ${a.countryNative}?`,
        answer: `Voor vloeiende 50fps 4K-weergave raden we een stabiele verbinding van ${a.bitrate} aan via ${a.ispPrimary} of gelijkwaardig glasvezel.`,
      },
      {
        question: `Werkt EuroStream rechtstreeks op ${a.devicePrimary}?`,
        answer: `Ja, de officiële app is beschikbaar in de app-store van ${a.devicePrimary} en binnen enkele seconden via QR-code gekoppeld.`,
      },
      {
        question: `Hoe zit het met licenties in ${a.countryNative}?`,
        answer: `${a.rightsSummary} Prijzen starten vanaf ${a.priceFrom}/maand zonder verborgen kosten.`,
      },
    ],
  },
  pt: {
    homeLabel: "Início",
    navFeatures: "Funcionalidades",
    navPricing: "Planos",
    navDevices: "Dispositivos",
    navApps: "Aplicações",
    navGuides: "Guias",
    navFaq: "FAQ",
    navBlog: "Blog",
    navContact: "Contacto",
    ctaStart: "Ver planos",
    ctaPlans: "Dispositivos compatíveis",
    rightsBadge: "Streaming Europeu Licenciado",
    sectionOverviewHeading: (topic, country) => `Visão técnica: ${topic} em ${country}`,
    sectionNetworkHeading: (country, isp) => `Redes de fibra e equipamentos em ${country} (${isp})`,
    sectionChecklistHeading: (topic) => `Lista de verificação para ${topic}`,
    sectionSpecsHeading: (code) => `Especificações técnicas (${code})`,
    sectionComplianceHeading: (country) => `Direitos de transmissão e faturação em ${country}`,
    faqHeading: (country) => `Perguntas frequentes em ${country}`,
    relatedHeading: "Guias e artigos relacionados",
    tableHeaders: ["Parâmetro", "Especificação", "Estado", "Contexto"],
    metaSuffix: "Especificações técnicas verificadas, otimização para fibra local e planos transparentes.",
    introTemplate: (a) =>
      `${a.topicTitle} foi desenvolvido para utilizadores em ${a.countryNative} com operadores como ${a.ispList} e dispositivos ${a.deviceList}. ${a.localContext} A partir de ${a.priceFrom}/mês, a EuroStream assegura ${a.techFocus}.`,
    overviewParagraph: (a) =>
      `Em ${a.countryNative}, a estabilidade da transmissão resulta da combinação entre ${a.techFocus} e os codecs ${a.codecs}. Com uma largura de banda recomendada de ${a.bitrate}, a latência mantém-se próxima de ${a.latency}. ${a.localContext} A taxa de bits adaptativa evita quebras mesmo em horários de maior tráfego.`,
    networkParagraph: (a) =>
      `Nas redes FTTH de ${a.ispList} em ${a.countryNative}, o encaminhamento direto para nós europeus beneficia equipamentos como ${a.deviceList}. Mantendo ${a.bitrate}, o perfil 4K HDR é ativado automaticamente. Destaques regionais: ${a.highlights.join("; ")}.`,
    complianceParagraph: (a) =>
      `${a.rightsSummary} Todos os planos em ${a.countryNative} são faturados em ${a.currency} desde ${a.priceFrom}/mês com IVA incluído e cancelamento simples.`,
    faqsBuilder: (a) => [
      {
        question: `Que velocidade de internet é recomendada para ${a.topicTitle} em ${a.countryNative}?`,
        answer: `Recomendamos ${a.bitrate} estáveis através da ${a.ispPrimary} ou ligação por cabo Ethernet para streaming fluido a 50fps.`,
      },
      {
        question: `A aplicação oficial está disponível na ${a.devicePrimary}?`,
        answer: `Sim, pode instalar a aplicação verificada na loja oficial da ${a.devicePrimary} e emparelhar a conta por código QR.`,
      },
      {
        question: `Como funcionam os direitos de distribuição em ${a.countryNative}?`,
        answer: `${a.rightsSummary} Os planos começam em ${a.priceFrom}/mês sem fidelização obrigatória.`,
      },
    ],
  },
  pl: {
    homeLabel: "Start",
    navFeatures: "Funkcje",
    navPricing: "Cennik",
    navDevices: "Urządzenia",
    navApps: "Aplikacje",
    navGuides: "Poradniki",
    navFaq: "FAQ",
    navBlog: "Blog",
    navContact: "Kontakt",
    ctaStart: "Zobacz pakiety",
    ctaPlans: "Sprawdź urządzenia",
    rightsBadge: "Licencjonowany Streaming UE",
    sectionOverviewHeading: (topic, country) => `Przegląd techniczny: ${topic} w ${country}`,
    sectionNetworkHeading: (country, isp) => `Sieci światłowodowe i sprzęt w ${country} (${isp})`,
    sectionChecklistHeading: (topic) => `Kroki konfiguracji: ${topic}`,
    sectionSpecsHeading: (code) => `Parametry techniczne (${code})`,
    sectionComplianceHeading: (country) => `Prawa licencyjne i rozliczenia w ${country}`,
    faqHeading: (country) => `Najczęstsze pytania w ${country}`,
    relatedHeading: "Powiązane poradniki i instrukcje",
    tableHeaders: ["Parametr", "Specyfikacja", "Status", "Zastosowanie"],
    metaSuffix: "Sprawdzone parametry techniczne, optymalizacja pod polskich operatorów i jasne zasady.",
    introTemplate: (a) =>
      `${a.topicTitle} został przygotowany dla gospodarstw domowych w ${a.countryNative}, korzystających z sieci ${a.ispList} oraz urządzeń ${a.deviceList}. ${a.localContext} Już od ${a.priceFrom}/mies. EuroStream zapewnia ${a.techFocus}.`,
    overviewParagraph: (a) =>
      `Płynne odtwarzanie w ${a.countryNative} opiera się na połączeniu ${a.techFocus} z wydajnymi kodekami (${a.codecs}). Przy zalecanej przepustowości ${a.bitrate} opóźnienie transmisji wynosi około ${a.latency}. ${a.localContext} Adaptacyjny dobór jakości chroni obraz przed buforowaniem w godzinach szczytu.`,
    networkParagraph: (a) =>
      `Użytkownicy łączy ${a.ispList} w ${a.countryNative} korzystają z bezpośredniego styku w europejskich punktach wymiany ruchu na urządzeniach ${a.deviceList}. Stałe ${a.bitrate} pozwala uzyskać obraz 4K HDR przy 50 kl./s. Atuty lokalne: ${a.highlights.join("; ")}.`,
    complianceParagraph: (a) =>
      `${a.rightsSummary} Wszystkie plany w ${a.countryNative} rozliczane są przejrzyście w walucie ${a.currency} od ${a.priceFrom} miesięcznie bez długoterminowych zobowiązań.`,
    faqsBuilder: (a) => [
      {
        question: `Jaka prędkość internetu jest potrzebna dla ${a.topicTitle} w ${a.countryNative}?`,
        answer: `Zalecamy stabilne łącze ${a.bitrate} u operatora ${a.ispPrimary} lub połączenie przewodowe Ethernet do płynnego obrazu 50fps.`,
      },
      {
        question: `Czy aplikacja działa bezpośrednio na ${a.devicePrimary}?`,
        answer: `Tak, oficjalna aplikacja EuroStream znajduje się w sklepie ${a.devicePrimary} i loguje się szybkim kodem QR.`,
      },
      {
        question: `Jak wyglądają prawa do transmisji w ${a.countryNative}?`,
        answer: `${a.rightsSummary} Ceny zaczynają się od ${a.priceFrom}/mies. z możliwością rezygnacji w dowolnym momencie.`,
      },
    ],
  },
};
