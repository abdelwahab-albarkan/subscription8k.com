export interface HomepageNavAnchor {
  id: string;
  label: string;
}

export interface HomepageTutorialCard {
  title: string;
  href: string;
  summary: string;
  image: string;
  imageAlt: string;
  readTime: string;
}

export interface HomepageFeatureDetail {
  title: string;
  subtitle: string;
  description: string;
  href: string;
  anchorLabel: string;
  image: string;
  imageAlt: string;
}

export interface HomepageLinkItem {
  anchor: string;
  href: string;
  summary: string;
}

export interface HomepageLinkGroup {
  category: string;
  description: string;
  items: HomepageLinkItem[];
}

export const HOMEPAGE_QUICK_NAV: HomepageNavAnchor[] = [
  { id: "catalog-showcase", label: "Movies & Series" },
  { id: "subscriptions", label: "Subscription Plans" },
  { id: "reseller", label: "Reseller Panel" },
  { id: "about", label: "About EuroStream" },
  { id: "features", label: "Features" },
  { id: "devices", label: "Devices" },
  { id: "guides", label: "Setup Guides" },
  { id: "regions", label: "European Markets" },
  { id: "faq", label: "FAQ" },
  { id: "support", label: "Support" },
  { id: "explore", label: "Explore All Pages" },
];

export const HOMEPAGE_FEATURES_SUMMARY: HomepageFeatureDetail[] = [
  {
    title: "4K UHD HDR10 & HLG Video Profiles",
    subtitle: "HEVC (H.265) & AV1 Adaptive Bitrates",
    description:
      "Adaptive bitrate ladders adjust across 25–100+ Mbps European fibre broadband without forcing manual quality switches on Smart TVs.",
    href: "/gb/en/technology/hevc-vs-av1-codecs",
    anchorLabel: "Compare HEVC & AV1 4K codec efficiency",
    image: "/images/quality-4k.webp",
    imageAlt: "4K Ultra HD HDR10 streaming playback on modern living room display",
  },
  {
    title: "50fps European PAL Broadcast Cadence",
    subtitle: "Smooth Live Sports & Broadcast Motion",
    description:
      "Matches European 50Hz output cadence on Apple TV 4K, Nvidia Shield TV Pro, and Smart TVs to prevent judder on fast football and motorsport feeds.",
    href: "/gb/en/technology/50fps-european-broadcast",
    anchorLabel: "Inspect 50fps European broadcast engineering",
    image: "/images/anti-freeze-tech.webp",
    imageAlt: "Smooth 50fps broadcast streaming cadence visualization",
  },
  {
    title: "Regional IXP Peering & DNS Routing",
    subtitle: "DE-CIX, AMS-IX, France-IX, LINX, MIX & PLIX",
    description:
      "Practical network guides built around major European Internet Exchange nodes for Deutsche Telekom, Orange, Movistar, TIM, KPN, and Virgin Media.",
    href: "/gb/en/technology/eu-cdn-peering-architecture",
    anchorLabel: "Review European IXP peering architecture",
    image: "/images/iptv-server-infrastruktur.webp",
    imageAlt: "European server infrastructure and regional network peering diagram",
  },
  {
    title: "Xtream Codes API, M3U Plus & EU Portability",
    subtitle: "Multi-Account Household Control (1–4 Devices)",
    description:
      "Connect using official IPTV player credentials on Smart TVs and streaming sticks across Europe, aligned with EU Regulation 2017/1128 travel portability.",
    href: "/gb/en/streaming/eu-travel-portability-streaming",
    anchorLabel: "Read EU cross-border travel portability details",
    image: "/images/vpn-shield.webp",
    imageAlt: "Authorized multi-device access and EU portability safeguard",
  },
];

export const HOMEPAGE_TUTORIAL_CARDS: HomepageTutorialCard[] = [
  {
    title: "Smart TV App Installation & QR Pairing Guide",
    href: "/gb/en/guides/setup-smart-tv-qr-setup",
    summary:
      "Walks through installing official Smart TV IPTV players on Samsung Tizen or LG webOS and linking Xtream Codes or M3U credentials cleanly via QR code.",
    image: "/images/iptv-samsung-tv-setup.webp",
    imageAlt: "Samsung Tizen Smart TV IPTV installation and QR pairing interface",
    readTime: "4 min tutorial",
  },
  {
    title: "IPTV EPG, 7-Day Catch-Up & Timeshift Setup",
    href: "/gb/en/guides/iptv-epg-catchup-timeshift-guide",
    summary:
      "Explains how to sync XMLTV electronic program guides, adjust local European timezone offsets, and enable replay catch-up in TiviMate and IBO Player Pro.",
    image: "/images/iptv/guides/iptv-tv-guide.webp",
    imageAlt: "Electronic Program Guide schedule on Smart TV display",
    readTime: "5 min tutorial",
  },
  {
    title: "Router QoS & Gigabit Ethernet Setup for 4K TVs",
    href: "/gb/en/guides/setup-router-qos-ethernet-setup",
    summary:
      "Shows how to eliminate wireless packet drops with wired Gigabit Ethernet or router QoS prioritization during peak evening viewing hours.",
    image: "/images/iptv/setup/iptv-heimnetzwerk.webp",
    imageAlt: "Home router and wired Ethernet network setup for 4K streaming",
    readTime: "6 min tutorial",
  },
  {
    title: "Wi-Fi 6 / 6E 5GHz Channel Optimization",
    href: "/gb/en/guides/setup-wifi-6-streaming-setup",
    summary:
      "Covers separating 2.4GHz and 5GHz/6GHz bands and selecting uncongested European DFS channels for Amazon Fire TV and Apple TV 4K.",
    image: "/images/iptv/setup/iptv-einrichten.webp",
    imageAlt: "Wi-Fi 6 wireless channel tuning for Ultra HD Smart TV streaming",
    readTime: "4 min tutorial",
  },
  {
    title: "Multi-Room Household Device Activation (1–4 Accounts)",
    href: "/gb/en/guides/setup-multi-room-activation",
    summary:
      "Explains how concurrent connections map across living room TVs, bedrooms, and tablets without triggering simultaneous session conflicts.",
    image: "/images/iptv/devices/iptv-mehrere-geraete.webp",
    imageAlt: "Multi-room European 4K streaming across television, laptop, and tablet",
    readTime: "4 min tutorial",
  },
  {
    title: "Fix 4K Buffering & Bitrate Drops Diagnostics",
    href: "/gb/en/troubleshooting/fix-4k-buffering",
    summary:
      "Diagnoses ISP evening throttling, DNS latency, and Smart TV player buffer cache settings so 4K HDR streams maintain stable throughput.",
    image: "/images/zero-buffer.webp",
    imageAlt: "Diagnostic check resolving 4K buffering and bitrate fluctuations",
    readTime: "5 min runbook",
  },
];

export const HOMEPAGE_FAQS = [
  {
    question: "What client subscription durations and account options does EuroStream offer?",
    answer:
      "EuroStream offers Client IPTV Subscriptions across 3 Months ($39.99–$99.99), 6 Months ($56.99–$134.99), and 12 Months ($79.99–$179.99), supporting 1, 2, 3, or 4 simultaneous accounts per household.",
  },
  {
    question: "What does the EuroStream Reseller Server Panel include and what does it cost?",
    answer:
      "Our active EuroStream IPTV Reseller Server Panel starts at $300.00 for 10 wholesale credits valid for 120 months (10 years). Credits allow resellers to create and manage client accounts across 1–4 connections via Xtream Codes and M3U.",
  },
  {
    question: "Which devices and IPTV player apps work with EuroStream?",
    answer:
      "EuroStream works across Samsung Tizen TV, LG webOS Smart TV, Apple TV 4K, Amazon Fire TV Stick 4K Max & Fire TV Cube, Android TV / Nvidia Shield Pro, Sony Bravia, Roku, Windows/macOS, iOS, and Android using TiviMate, IBO Player Pro, IPTV Smarters Pro, or Smart IPTV.",
  },
  {
    question: "Can I request a Free Test before committing to a subscription or reseller panel?",
    answer:
      "Yes. Both Client IPTV Subscriptions and the EuroStream IPTV Reseller Server Panel support Free Test coordination. Select 'Free Test' on /order and send the pre-filled WhatsApp request to +212 625-218443 so our team validates device compatibility first.",
  },
  {
    question: "How do WhatsApp ordering and customer support work?",
    answer:
      "EuroStream uses direct WhatsApp ordering without online checkout gateways or payment proof uploads. When you submit /order, your request is logged with status WHATSAPP_PENDING and opens a pre-filled WhatsApp message to +212 625-218443. Email assistance is also available at support@eurostream.eu.",
  },
  {
    question: "Which European countries and languages are supported?",
    answer:
      "Our documentation, network tuning guides, and localized hubs cover 16 European countries (Germany, France, Spain, Italy, United Kingdom, Netherlands, Belgium, Austria, Switzerland, Portugal, Sweden, Denmark, Norway, Poland, Czechia, Ireland) across 8 European languages.",
  },
];

export const EXPLORE_LINK_CATEGORIES: HomepageLinkGroup[] = [
  {
    category: "Subscription Plans",
    description: "Compare 3, 6 & 12 Month single and multi-account streaming packages.",
    items: [
      {
        anchor: "Compare All Client Subscription Prices",
        href: "/pricing",
        summary: "Full side-by-side matrix for 3, 6 & 12 Month plans across 1–4 accounts.",
      },
      {
        anchor: "Client IPTV Subscriptions Specification Page",
        href: "/panels/client-iptv-subscription",
        summary: "Detailed tier breakdown, Xtream/M3U formats, and account flexibility.",
      },
      {
        anchor: "Request a Subscription or Free Test via WhatsApp",
        href: "/order",
        summary: "Interactive order configurator connecting directly with our WhatsApp desk.",
      },
      {
        anchor: "Annual 12-Month European Streaming Plan",
        href: "/gb/en/plans/annual-billing-plan",
        summary: "Long-term 12-month value guide with pricing and Smart TV features.",
      },
      {
        anchor: "4-Connection Household 4K Plan Guide",
        href: "/gb/en/plans/premium-4k-family-plan",
        summary: "Multi-room plan guide built for simultaneous living room and mobile screens.",
      },
      {
        anchor: "Essential Dual-Screen Plan Guide",
        href: "/gb/en/plans/essential-hd-plan",
        summary: "Two-connection household option for TV plus secondary tablet or laptop.",
      },
    ],
  },
  {
    category: "Reseller Solutions",
    description: "Wholesale panel tiers, 10-credit management, and localized partner hubs.",
    items: [
      {
        anchor: "Active EuroStream Reseller Panels Catalog",
        href: "/panels",
        summary: "Explore EuroStream reseller options, credit models, and player integrations.",
      },
      {
        anchor: "10-Credit Reseller Server Panel (120 Months / $300)",
        href: "/panels/european-reseller-panel",
        summary: "Complete technical specs for our active 10-credit 10-year reseller server panel.",
      },
      {
        anchor: "European IPTV Reseller Panel (UK & Europe Hub)",
        href: "/en/iptv-reseller-panel",
        summary: "English partner workflow covering credits, Smart TVs, and EU compliance.",
      },
      {
        anchor: "IPTV Reseller Panel Deutschland (DE Hub)",
        href: "/de/iptv-reseller-panel",
        summary: "German reseller guide optimized for DE-CIX peering and Deutsche Telekom.",
      },
      {
        anchor: "Panneau Revendeur IPTV France (FR Hub)",
        href: "/fr/panneau-revendeur-iptv",
        summary: "French partner guide covering credits, Orange/Free fiber, and Smart TVs.",
      },
      {
        anchor: "Panel Revendedor IPTV España (ES Hub)",
        href: "/es/panel-revendedor-iptv",
        summary: "Spanish reseller overview for Movistar, DIGI, and Orange fiber networks.",
      },
    ],
  },
  {
    category: "Device Guides",
    description: "Hardware compatibility specifications for Smart TVs, streaming boxes, and apps.",
    items: [
      {
        anchor: "Full European Device Compatibility Directory",
        href: "/devices",
        summary: "Hardware requirements across televisions, TV boxes, desktops, and phones.",
      },
      {
        anchor: "Supported IPTV Player Applications",
        href: "/apps",
        summary: "TiviMate, IBO Player Pro, Smart IPTV, and IPTV Smarters integration details.",
      },
      {
        anchor: "Samsung Tizen Smart TV Compatibility Guide",
        href: "/gb/en/devices/samsung-tizen-tv-compatibility",
        summary: "Supported Tizen app installs, 4K HDR decode specs, and EPG configuration.",
      },
      {
        anchor: "LG webOS Smart TV Compatibility Guide",
        href: "/gb/en/devices/lg-webos-tv-compatibility",
        summary: "LG Content Store setup steps and OLED HDR10 / HLG tuning recommendations.",
      },
      {
        anchor: "Apple TV 4K Streaming Specifications",
        href: "/gb/en/devices/apple-tv-4k-compatibility",
        summary: "tvOS player apps, 50Hz PAL frame-rate matching, and Dolby Audio output.",
      },
      {
        anchor: "Amazon Fire TV Stick 4K Max & Cube Guide",
        href: "/gb/en/devices/amazon-fire-tv-compatibility",
        summary: "FireOS Downloader / player instructions and Wi-Fi 6 throughput tips.",
      },
      {
        anchor: "Nvidia Shield TV Pro Setup & Specs",
        href: "/gb/en/devices/nvidia-shield-tv-compatibility",
        summary: "Gigabit Ethernet configuration and AI-enhanced 4K Android TV playback.",
      },
    ],
  },
  {
    category: "Setup Tutorials",
    description: "Step-by-step installation, playlist formatting, and buffering diagnostics.",
    items: [
      {
        anchor: "All Setup Guides & Network Diagnostics",
        href: "/guides",
        summary: "Browse Smart TV, router QoS, HDMI eARC, and EPG setup runbooks.",
      },
      {
        anchor: "Xtream Codes API & M3U Plus Configuration",
        href: "/gb/en/apps/xtream-codes-api-m3u-iptv",
        summary: "How server hostnames, credentials, and M3U URLs connect inside players.",
      },
      {
        anchor: "Smart TV App Installation & QR Code Pairing",
        href: "/gb/en/guides/setup-smart-tv-qr-setup",
        summary: "Fast mobile QR activation workflow for Samsung, LG, and Android Smart TVs.",
      },
      {
        anchor: "IPTV EPG, 7-Day Catch-Up & Timeshift Setup",
        href: "/gb/en/guides/iptv-epg-catchup-timeshift-guide",
        summary: "Configure electronic program guides, XMLTV refresh, and replay schedules.",
      },
      {
        anchor: "Fix 4K Buffering & Bitrate Drops",
        href: "/gb/en/troubleshooting/fix-4k-buffering",
        summary: "Troubleshoot router QoS, DNS latency, and peak-hour ISP congestion.",
      },
      {
        anchor: "Peak-Evening ISP Congestion Diagnostics",
        href: "/gb/en/troubleshooting/isp-congestion-diagnostics",
        summary: "Measure single-thread European CDN routing during live weekend events.",
      },
    ],
  },
  {
    category: "Regional Pages",
    description: "Localized European market hubs across 16 countries and 8 languages.",
    items: [
      {
        anchor: "All 16 European Markets Directory",
        href: "/countries",
        summary: "Full index of EuroStream country hubs, ISPs, and localized languages.",
      },
      {
        anchor: "EuroStream Germany Hub (Deutsch)",
        href: "/de/de",
        summary: "German Smart TV guides, DE-CIX peering insights, and DE plan options.",
      },
      {
        anchor: "EuroStream France Hub (Français)",
        href: "/fr/fr",
        summary: "French Orange/Free fiber optimization, players, and FR localized pages.",
      },
      {
        anchor: "EuroStream Spain Hub (Español)",
        href: "/es/es",
        summary: "Spanish Movistar/DIGI tuning, EPG formatting, and ES setup runbooks.",
      },
      {
        anchor: "EuroStream Italy Hub (Italiano)",
        href: "/it/it",
        summary: "Italian TIM/Fastweb peering, Smart TV guides, and IT reseller info.",
      },
      {
        anchor: "EuroStream United Kingdom Hub (English)",
        href: "/gb/en",
        summary: "UK broadband tuning, 50fps broadcast guides, and EN support resources.",
      },
      {
        anchor: "EuroStream Netherlands Hub (Nederlands)",
        href: "/nl/nl",
        summary: "Dutch KPN/Ziggo AMS-IX guides and NL compatibility overview.",
      },
      {
        anchor: "EuroStream Portugal & Poland Hubs",
        href: "/pt/pt",
        summary: "Explore Portuguese (/pt/pt) and Polish (/pl/pl) local streaming pages.",
      },
    ],
  },
  {
    category: "Blog and Educational Content",
    description: "Streaming engineering breakdowns, live TMDB discovery, and hardware comparisons.",
    items: [
      {
        anchor: "EuroStream Engineering Journal & Blog",
        href: "/blog",
        summary: "Technical articles covering codecs, IXP routing, and player architecture.",
      },
      {
        anchor: "Live Dynamic Movies & TV Series Catalog (TMDB)",
        href: "/catalog",
        summary: "Browse trending European cinema and weekly TV series live from TMDB.",
      },
      {
        anchor: "Platform Architecture & Technical Features",
        href: "/features",
        summary: "Inspect HDR10, HLG, 50fps frame pacing, and multi-device architecture.",
      },
      {
        anchor: "HEVC (H.265) vs AV1 Video Codecs Guide",
        href: "/gb/en/technology/hevc-vs-av1-codecs",
        summary: "Bitrate efficiency analysis for European 4K living room hardware.",
      },
      {
        anchor: "Apple TV 4K vs Nvidia Shield TV Pro Comparison",
        href: "/gb/en/comparisons/apple-tv-vs-nvidia-shield",
        summary: "Side-by-side hardware comparison for demanding 50fps HDR households.",
      },
      {
        anchor: "HLS vs MPEG-DASH Streaming Protocols",
        href: "/gb/en/comparisons/hls-vs-dash-protocols",
        summary: "How adaptive segmented streaming handles fast channel zapping and ABR.",
      },
    ],
  },
  {
    category: "Contact and Support",
    description: "Direct WhatsApp assistance, help documentation, FAQs, and legal disclosures.",
    items: [
      {
        anchor: "Contact EuroStream Partner & Support Desk",
        href: "/contact",
        summary: "Reach our support email or start a direct WhatsApp conversation (+212 625-218443).",
      },
      {
        anchor: "Customer Support & Security Center",
        href: "/support",
        summary: "Guidance on official app verification, device management, and GDPR controls.",
      },
      {
        anchor: "Frequently Asked Questions (FAQ)",
        href: "/faq",
        summary: "Answers covering subscriptions, 10-credit panels, Free Tests, and apps.",
      },
      {
        anchor: "About EuroStream Infrastructure",
        href: "/about",
        summary: "Learn about our European streaming methodology and onboarding workflow.",
      },
      {
        anchor: "GDPR Privacy Policy",
        href: "/privacy",
        summary: "How EuroStream handles inquiry data and European privacy compliance.",
      },
      {
        anchor: "Terms of Service",
        href: "/terms",
        summary: "Commercial terms for subscriptions, reseller panels, and territorial rules.",
      },
      {
        anchor: "Refund & Order Review Policy",
        href: "/refund-policy",
        summary: "Pre-activation testing safeguards and order review transparency.",
      },
    ],
  },
];
