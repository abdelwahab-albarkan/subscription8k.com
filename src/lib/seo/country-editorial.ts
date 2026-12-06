export interface CountryEditorialProfile {
  ixpName: string;
  ixpCities: string;
  popularRouters: string[];
  paymentMethods: string[];
  regulatorName: string;
  vatNote: string;
  broadbandInsight: string;
  expatNote: string;
  householdScenario: string;
}

export const COUNTRY_EDITORIAL: Record<string, CountryEditorialProfile> = {
  de: {
    ixpName: "DE-CIX Frankfurt",
    ixpCities: "Frankfurt, Munich, Berlin, Hamburg",
    popularRouters: ["AVM FRITZ!Box 7590 AX", "FRITZ!Box 6690 Cable", "Telekom Speedport Smart 4"],
    paymentMethods: ["SEPA Lastschrift", "Klarna Sofort", "Visa / Mastercard", "PayPal"],
    regulatorName: "Landesmedienanstalten & EU 2017/1128",
    vatNote: "19% MwSt. ausgewiesen",
    broadbandInsight:
      "Vectoring VDSL up to 250 Mbps, DOCSIS 3.1 cable networks, and expanding FTTH fibre rings benefit from direct DE-CIX peering and FRITZ!Box DSCP QoS prioritization.",
    expatNote:
      "International professionals in Berlin, Munich, and Frankfurt often combine German public broadcasts with English-audio cinema tracks and dual-subtitle playback.",
    householdScenario:
      "Multi-room Altbau apartments frequently rely on 5GHz Wi-Fi mesh repeaters or Powerline/Cat6 backhaul to keep 50fps football streams uninterrupted.",
  },
  fr: {
    ixpName: "France-IX Paris",
    ixpCities: "Paris, Lyon, Marseille, Toulouse",
    popularRouters: ["Orange Livebox 6 / 7", "Freebox Pop / Ultra", "SFR Box 8X"],
    paymentMethods: ["Carte Bancaire (CB)", "SEPA", "PayPal", "Apple Pay"],
    regulatorName: "ARCOM",
    vatNote: "TVA française 20% incluse",
    broadbandInsight:
      "France leads Western Europe in symmetric FTTH deployment across urban and suburban zones, allowing multiple simultaneous 4K HDR streams over Orange, Free, and Bouygues lines.",
    expatNote:
      "English-speaking households in Paris, Nice, and Lyon enjoy seamless VF/VOSTFR switching, AirPlay 2 casting, and EU portability across TGV rail routes.",
    householdScenario:
      "Modern Freebox and Livebox Wi-Fi 6E gateways automatically steer Apple TV 4K and Smart TVs onto clean 5GHz/6GHz channels for low-jitter live television.",
  },
  es: {
    ixpName: "ESPANIX Madrid & CATNIX Barcelona",
    ixpCities: "Madrid, Barcelona, Valencia, Málaga",
    popularRouters: ["Movistar Router Smart WiFi 6", "Orange Livebox Fibra", "DIGI ZTE Wi-Fi 6"],
    paymentMethods: ["Bizum", "Visa / Mastercard", "SEPA", "PayPal"],
    regulatorName: "CNMC",
    vatNote: "IVA 21% incluido",
    broadbandInsight:
      "Spain's dense symmetric 600 Mbps and 1 Gbps fibre footprint supports high-bitrate HEVC Main10 and AV1 profiles with minimal buffering even during prime-time weekend matches.",
    expatNote:
      "Coastal residents and remote workers in Madrid, Barcelona, Málaga, and Alicante value bilingual Spanish/English interfaces and instant monthly cancellation.",
    householdScenario:
      "Thick concrete walls in Spanish apartment buildings make wired Gigabit Ethernet or Wi-Fi 6 mesh nodes ideal for living-room Samsung and LG Smart TVs.",
  },
  it: {
    ixpName: "MIX Milano & NaMeX Roma",
    ixpCities: "Milan, Rome, Turin, Bologna",
    popularRouters: ["TIM Hub+ Executive", "Fastweb NeXXt", "Vodafone Station Wi-Fi 6"],
    paymentMethods: ["Satispay", "PostePay / Carta", "SEPA", "PayPal"],
    regulatorName: "AGCOM",
    vatNote: "IVA 22% inclusa",
    broadbandInsight:
      "Italy mixes high-speed Open Fiber / FiberCop FTTH in major cities with FTTC cabinets in regional towns, making CMAF adaptive bitrate switching vital to prevent stutters.",
    expatNote:
      "International residents in Milan, Rome, and Florence rely on dual-track audio and customizable SDH subtitles across mobile tablets and living-room TVs.",
    householdScenario:
      "Tuning TIM Hub+ or Fastweb NeXXt DNS and separating 2.4GHz IoT gadgets from 5GHz Smart TV SSIDs preserves crisp 50fps evening sports clarity.",
  },
  gb: {
    ixpName: "LINX London & IXManchester",
    ixpCities: "London, Manchester, Birmingham, Edinburgh",
    popularRouters: ["BT Smart Hub 2", "Virgin Media Hub 5", "Sky Max Hub"],
    paymentMethods: ["UK Debit / Credit Cards", "Apple Pay", "Google Pay", "PayPal"],
    regulatorName: "Ofcom",
    vatNote: "20% UK VAT included",
    broadbandInsight:
      "UK households span Openreach FTTP, Virgin Media DOCSIS 3.1 coax, and alt-nets like Hyperoptic and CityFibre, all peering directly via LINX for sub-15ms CDN round trips.",
    expatNote:
      "British households demand official Roku, Apple TV 4K, Fire TV 4K Max, and Smart TV apps with native 50Hz PAL motion handling and clean GBP pricing.",
    householdScenario:
      "Peak Sunday evening viewing across multiple bedrooms benefits from QoS packet prioritization and wired Ethernet on Virgin Hub 5 or BT Smart Hub 2.",
  },
  nl: {
    ixpName: "AMS-IX Amsterdam",
    ixpCities: "Amsterdam, Rotterdam, Utrecht, Eindhoven",
    popularRouters: ["KPN Box 12 / 14", "Ziggo SmartWifi Modem", "FRITZ!Box 5590 Fiber"],
    paymentMethods: ["iDEAL", "SEPA Incasso", "Visa / Mastercard", "PayPal"],
    regulatorName: "Commissariaat voor de Media & ACM",
    vatNote: "21% Nederlandse btw inbegrepen",
    broadbandInsight:
      "With near-universal KPN Glasvezel, Odido, and Ziggo Gigabit availability plus direct AMS-IX peering, Dutch homes achieve rapid channel zapping and 4K HDR stability.",
    expatNote:
      "Internationals across the Randstad use EuroStream's English/Dutch profile toggle, iDEAL instant activation, and native Chromecast / AirPlay 2 support.",
    householdScenario:
      "Dutch row houses with KPN Box 12 mesh points effortlessly stream four simultaneous 1080p/4K feeds across LG OLED TVs, iPads, and laptops.",
  },
  be: {
    ixpName: "BNIX Brussels",
    ixpCities: "Brussels, Antwerp, Ghent, Liège",
    popularRouters: ["Proximus Internet Box", "Telenet Wi-Fi 6 Modem", "VOO Netgear Gateway"],
    paymentMethods: ["Bancontact", "Payconiq", "SEPA", "Visa / Mastercard"],
    regulatorName: "VRM / CSA / BIPT",
    vatNote: "21% BTW / TVA inclus",
    broadbandInsight:
      "Belgian networks combine Proximus fibre expansion with high-capacity Telenet and VOO cable segments peered directly at BNIX Brussels.",
    expatNote:
      "Brussels EU-quarter families switch seamlessly between Nederlands and Français profiles inside one unified household subscription.",
    householdScenario:
      "Bilingual Belgian homes appreciate separate Watchlists, Kids PIN locks, and Bancontact billing without long hardware contracts.",
  },
  at: {
    ixpName: "VIX Vienna Internet eXchange",
    ixpCities: "Vienna, Graz, Linz, Innsbruck",
    popularRouters: ["A1 WLAN Box", "Magenta Home Box Fiber", "AVM FRITZ!Box 7530 AX"],
    paymentMethods: ["EPS Überweisung", "SEPA Lastschrift", "Klarna", "Visa / Mastercard"],
    regulatorName: "RTR / KommAustria",
    vatNote: "20% österreichische USt. inkl.",
    broadbandInsight:
      "Austrian A1 fibre/VDSL, Magenta coax, and Drei 5G home routers connect cleanly through VIX Vienna and Frankfurt redundant CDN edges.",
    expatNote:
      "Vienna diplomatic and tech communities benefit from German/English UI switching, 7-day replay, and offline downloads for ÖBB train commutes.",
    householdScenario:
      "Alpine and urban Austrian households alike maintain steady 1080p/4K streams via adaptive HEVC bitrates and 5GHz Wi-Fi channel optimization.",
  },
  ch: {
    ixpName: "SwissIX Zurich & CIXP Geneva",
    ixpCities: "Zurich, Geneva, Basel, Bern, Lugano",
    popularRouters: ["Swisscom Internet-Box 4", "Sunrise Connect Box 3", "Salt Fiber Box X6"],
    paymentMethods: ["TWINT", "PostFinance", "Visa / Mastercard", "Swiss QR-Bill"],
    regulatorName: "BAKOM / OFCOM",
    vatNote: "8.1% Schweizer MwSt. inkl.",
    broadbandInsight:
      "Switzerland's 10Gbps XGS-PON fibre networks (Swisscom, Salt, Init7) deliver ultra-low latency to Zurich and Geneva edge servers with zero prime-time congestion.",
    expatNote:
      "Trilingual German, French, and Italian households across Swiss cantons rely on per-profile language preferences and TWINT instant checkout.",
    householdScenario:
      "High-end OLED living rooms paired with Apple TV 4K and Dolby Atmos eARC soundbars take full advantage of 10-bit HDR10 and HLG streams.",
  },
  pt: {
    ixpName: "GigaPIX Lisbon & Porto",
    ixpCities: "Lisbon, Porto, Braga, Faro",
    popularRouters: ["MEO FiberGateway", "NOS Giga Router", "Vodafone Smart Router 2"],
    paymentMethods: ["MB WAY", "Multibanco", "Visa / Mastercard", "PayPal"],
    regulatorName: "ERC & ANACOM",
    vatNote: "IVA 23% incluído",
    broadbandInsight:
      "Portugal boasts extensive FTTH coverage from MEO, NOS, and Vodafone PT, routing traffic efficiently via GigaPIX Lisbon for low-latency live broadcasts.",
    expatNote:
      "Digital nomads and international families in Lisbon, Cascais, Porto, and the Algarve enjoy clear PT-PT / EN localization and MB WAY payments.",
    householdScenario:
      "Coastal villas and city apartments achieve reliable 4K playback on Xiaomi TV Boxes, Samsung Tizen, and LG webOS via 5GHz DFS channels.",
  },
  se: {
    ixpName: "Netnod Stockholm & Gothenburg",
    ixpCities: "Stockholm, Gothenburg, Malmö, Uppsala",
    popularRouters: ["Telia Smart Wifi", "Bahnhof Router", "Asus ZenWiFi AX Mesh"],
    paymentMethods: ["Swish", "Klarna", "Visa / Mastercard", "Apple Pay"],
    regulatorName: "PTS & MPRT",
    vatNote: "25% svensk moms ingår",
    broadbandInsight:
      "Sweden's open-access Stadsnät city fibre infrastructure delivers symmetric multi-gigabit speeds with direct Netnod peering for sub-10ms CDN access.",
    expatNote:
      "Tech-forward Swedish households favor Apple TV 4K, Samsung OLED, and Google TV clients with transparent SEK monthly billing via Swish.",
    householdScenario:
      "Nordic family cabins and urban apartments use offline mobile downloads and bandwidth-efficient AV1/HEVC profiles seamlessly.",
  },
  dk: {
    ixpName: "DIX Danish Internet eXchange",
    ixpCities: "Copenhagen, Aarhus, Odense, Aalborg",
    popularRouters: ["YouSee Bredbåndsrouter", "Hiper Zyxel Fiber", "Ubiquiti UniFi"],
    paymentMethods: ["MobilePay", "Dankort / Visa", "Mastercard", "Apple Pay"],
    regulatorName: "Slots- og Kulturstyrelsen",
    vatNote: "25% dansk moms inkl.",
    broadbandInsight:
      "Danish coax and fibre lines across YouSee, Hiper, and Fastspeed route cleanly through Copenhagen DIX for smooth peak-evening 50fps viewing.",
    expatNote:
      "Copenhagen international residents appreciate instant MobilePay checkout, zero hardware rental, and AirPlay 2 / Chromecast support.",
    householdScenario:
      "Multi-screen Danish homes combine living-room LG webOS TVs with commuter iPads using 100-hour cloud DVR time-shifting.",
  },
  no: {
    ixpName: "NIX Oslo & Bergen",
    ixpCities: "Oslo, Bergen, Trondheim, Stavanger",
    popularRouters: ["Altibox FMG / Wifi+", "Telenor WiFi Ruter", "Google Nest Wifi Pro"],
    paymentMethods: ["Vipps", "Visa / Mastercard", "Apple Pay", "Klarna"],
    regulatorName: "Nkom & Medietilsynet (EEA)",
    vatNote: "25% norsk MVA inkludert",
    broadbandInsight:
      "Altibox and Telenor FTTH lines deliver rock-solid throughput in urban hubs, while adaptive CMAF protects cellular 5G viewing along fjord and mountain corridors.",
    expatNote:
      "Subscribers in Oslo and Stavanger enjoy clear NOK billing via Vipps, EEA portability rules, and 50fps live sports stability.",
    householdScenario:
      "Mountain hytte (cabin) 4G/5G routers stay smooth with EuroStream's 720p/1080p data-saver mode while city fibre runs full 4K HDR.",
  },
  pl: {
    ixpName: "PLIX Warszawa & EPIX Katowice",
    ixpCities: "Warsaw, Kraków, Wrocław, Gdańsk, Poznań",
    popularRouters: ["Orange Funbox 6", "Play Box Net", "Vectra Technicolor"],
    paymentMethods: ["BLIK", "Przelewy24", "Visa / Mastercard", "Google Pay"],
    regulatorName: "KRRiT & UKE",
    vatNote: "23% polski podatek VAT wliczony",
    broadbandInsight:
      "Rapid FTTH growth across Orange Światłowód, Play, Vectra, and INEA connects directly via PLIX Warsaw for crisp 4K live sports and cinema.",
    expatNote:
      "Polish and international viewers choose freely between lektor, Polish dubbing, or original English audio with SDH subtitles and BLIK billing.",
    householdScenario:
      "Apartments using Orange Funbox 6 or Xiaomi TV Stick 4K benefit from 5GHz channel planning and hardware-accelerated HEVC decoding.",
  },
  cz: {
    ixpName: "NIX.CZ Prague",
    ixpCities: "Prague, Brno, Ostrava, Plzeň",
    popularRouters: ["O2 Smart Box", "Vodafone Station", "TP-Link Archer AX55"],
    paymentMethods: ["CZ Bank Cards", "Apple Pay", "Google Pay", "SEPA / Transfer"],
    regulatorName: "RRTV & ČTÚ",
    vatNote: "21% česká DPH v ceně",
    broadbandInsight:
      "Prague's NIX.CZ exchange sits at the crossroads of Central European fibre, yielding ultra-fast channel switching on O2, Vodafone CZ, and T-Mobile networks.",
    expatNote:
      "International residents in Prague and Brno access German and English localized guides alongside transparent CZK monthly subscriptions.",
    householdScenario:
      "Czech Smart TV and Android TV box households get full 50fps support without needing legacy satellite dishes or proprietary STBs.",
  },
  ie: {
    ixpName: "INEX Dublin",
    ixpCities: "Dublin, Cork, Galway, Limerick",
    popularRouters: ["Eir Fibre Box", "Virgin Media Ireland Hub", "Vodafone Gigabox"],
    paymentMethods: ["Irish Debit / Credit Cards", "Apple Pay", "Revolut Pay", "SEPA"],
    regulatorName: "Coimisiún na Meán & ComReg",
    vatNote: "23% Irish VAT included",
    broadbandInsight:
      "SIRO FTTH, Eir Fibre, and Virgin Media Ireland connections exchange traffic locally at INEX Dublin for low-latency 4K streaming.",
    expatNote:
      "Irish households use official Fire TV, Apple TV, Roku, and Smart TV apps with seamless EU portability when flying across continental Europe.",
    householdScenario:
      "Rural and suburban Irish homes benefit from dual-band Wi-Fi tuning and Ethernet backhaul to avoid buffering during evening live broadcasts.",
  },
};
