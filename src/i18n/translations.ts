export type Language = 'en' | 'tr' | 'fr';

export interface IllustrativeHub {
  id: string;
  name: string;
  region: string;
  lat: number;
  lon: number;
  corridorType: 'air' | 'ocean' | 'multimodal';
  summary: string;
  modes: string[];
}

export interface TranslationContent {
  meta: {
    title: string;
    description: string;
  };
  loading: {
    label: string;
    sublabel: string;
  };
  nav: {
    home: string;
    about: string;
    services: string;
    calculator: string;
    network: string;
    contact: string;
    getQuote: string;
    openMenu: string;
    closeMenu: string;
    skipToContent: string;
  };
  hero: {
    eyebrow: string;
    headlineLine1Prefix: string;
    headlineLine1Highlight: string;
    headlineLine2Prefix: string;
    headlineLine2Highlight: string;
    description: string;
    primaryCta: string;
    secondaryCta: string;
    scrollIndicator: string;
    sceneCaption: string;
    webglFallbackTitle: string;
    webglFallbackDesc: string;
  };
  journey: {
    eyebrow: string;
    sectionTitle: string;
    progressLabel: string;
    chapters: {
      index: string;
      phase: string;
      title: string;
      description: string;
      telemetry: string;
    }[];
  };
  services: {
    eyebrow: string;
    headline: string;
    subtitle: string;
    learnMore: string;
    requestServiceQuote: string;
    modalClose: string;
    modalCapabilitiesLabel: string;
    modalFlowLabel: string;
    cutawayExterior: string;
    cutawayInterior: string;
    interactiveBadge: string;
    items: {
      id: 'air' | 'ocean' | 'road' | 'container' | 'warehousing';
      code: string;
      category: string;
      headline: string;
      description: string;
      features: string[];
      detailOverview: string;
      detailWorkflow: string[];
      quoteServiceValue: string;
      interactiveHint: string;
    }[];
    containerSpecs: {
      selectorLabel: string;
      internalLabel: string;
      volumeLabel: string;
      payloadLabel: string;
      standardNote: string;
      units: {
        id: '20dc' | '40dc' | '40hc' | 'special';
        code: string;
        name: string;
        internalDims: string;
        volume: string;
        maxPayload: string;
        useCase: string;
      }[];
    };
  };
  network: {
    eyebrow: string;
    headline: string;
    description: string;
    interactionHint: string;
    selectHubPrompt: string;
    corridorFilterAll: string;
    corridorFilterAir: string;
    corridorFilterOcean: string;
    corridorLabel: string;
    modesLabel: string;
    corridorBadge: string;
    hubs: IllustrativeHub[];
  };
  about: {
    eyebrow: string;
    headline: string;
    lead: string;
    bodyPrimary: string;
    bodySecondary: string;
    pillarsTitle: string;
    pillars: {
      code: string;
      title: string;
      description: string;
    }[];
    statementQuote: string;
  };
  certifications: {
    eyebrow: string;
    headline: string;
    subtitle: string;
    verifiedLabel: string;
    items: {
      id: 'iata' | 'tio';
      badgeCode: string;
      title: string;
      authority: string;
      description: string;
      highlights: string[];
    }[];
  };
  whyUs: {
    eyebrow: string;
    headline: string;
    subtitle: string;
    items: {
      index: string;
      title: string;
      description: string;
    }[];
  };
  process: {
    eyebrow: string;
    headline: string;
    subtitle: string;
    steps: {
      number: string;
      title: string;
      description: string;
      tag: string;
    }[];
  };
  quote: {
    eyebrow: string;
    headline: string;
    subtitle: string;
    fields: {
      fullName: string;
      companyName: string;
      email: string;
      phone: string;
      serviceType: string;
      origin: string;
      destination: string;
      cargoWeight: string;
      cargoDimensions: string;
      additionalDetails: string;
    };
    placeholders: {
      fullName: string;
      companyName: string;
      email: string;
      phone: string;
      origin: string;
      destination: string;
      cargoWeight: string;
      cargoDimensions: string;
      additionalDetails: string;
    };
    servicePlaceholder: string;
    serviceOptions: {
      air: string;
      ocean: string;
      road: string;
      container: string;
      warehousing: string;
      other: string;
    };
    submitButton: string;
    submittingButton: string;
    validation: {
      required: string;
      invalidEmail: string;
      invalidPhone: string;
      fixErrors: string;
      requiredNote: string;
      cooldownError: string;
      hourlyLimitError: string;
      duplicateError: string;
      botError: string;
      recaptchaRequired: string;
      recaptchaFailed: string;
      securityBadge: string;
      waitSecondsButton: string;
    };
    responses: {
      directTitle: string;
      directMessage: string;
      directSummaryLabel: string;
      sendWhatsAppButton: string;
      sendEmailButton: string;
      resetButton: string;
      liveSuccessTitle: string;
      liveSuccessMessage: string;
      liveErrorTitle: string;
      liveErrorMessage: string;
    };
    containerCaption: string;
    containerSpec: string;
    containerSwatches: {
      groupLabel: string;
      royal: string;
      navy: string;
      white: string;
    };
  };
  footer: {
    intro: string;
    navigationTitle: string;
    servicesTitle: string;
    contactTitle: string;
    followTitle: string;
    addressLabel: string;
    addressValue: string;
    openInMaps: string;
    emailValue: string;
    whatsappDirectLabel: string;
    privacyPolicy: string;
    termsConditions: string;
    copyright: string;
    legalModal: {
      privacyTitle: string;
      privacyBody: string[];
      termsTitle: string;
      termsBody: string[];
      close: string;
    };
  };
  whatsapp: {
    buttonLabel: string;
    title: string;
    subtitle: string;
    closeAria: string;
    items: {
      id: 'container' | 'air' | 'road' | 'warehousing' | 'general';
      label: string;
      prefill: string;
    }[];
  };
}

export const translations: Record<Language, TranslationContent> = {
  en: {
    meta: {
      title: 'OVAL GLOBAL — Worldwide International Air, Ocean, Road, Container & Warehousing Logistics',
      description:
        'Turkey-origin global air freight, ocean freight, road transportation, ISO container logistics, and intelligent warehousing connecting Europe, Africa, Asia, the Middle East, and the Americas.',
    },
    loading: {
      label: 'OVAL GLOBAL',
      sublabel: 'Initializing 3D Logistics Environment',
    },
    nav: {
      home: 'Home',
      about: 'About Us',
      services: 'Services',
      calculator: 'Calculator',
      network: 'Global Network',
      contact: 'Contact',
      getQuote: 'Get a Quote',
      openMenu: 'Open navigation menu',
      closeMenu: 'Close navigation menu',
      skipToContent: 'Skip to main content',
    },
    hero: {
      eyebrow: 'GLOBAL LOGISTICS. LIMITLESS POSSIBILITIES.',
      headlineLine1Prefix: 'Connecting the ',
      headlineLine1Highlight: 'World.',
      headlineLine2Prefix: 'Delivering ',
      headlineLine2Highlight: 'Beyond Borders.',
      description:
        'Turkey-origin international air freight, ocean container transportation, road freight, and export warehousing engineered for global supply chains across Europe, Africa, Asia, the Middle East, and the Americas.',
      primaryCta: 'Get a Quote',
      secondaryCta: 'Explore Our Services',
      scrollIndicator: 'Scroll to begin the journey',
      sceneCaption: 'Live 3D Architectural Visualization — Air, Maritime & Terminal Operations',
      webglFallbackTitle: 'Interactive 3D Preview Unavailable',
      webglFallbackDesc:
        'Your device or browser has WebGL disabled. Displaying high-clarity architectural graphics instead.',
    },
    journey: {
      eyebrow: 'END-TO-END LOGISTICS CONTINUUM',
      sectionTitle: 'One Seamless Choreography From Runway to Final Destination.',
      progressLabel: 'Journey Sequence',
      chapters: [
        {
          index: '01',
          phase: 'GLOBAL AIR FREIGHT CORRIDOR',
          title: 'Cargo Aircraft in Flight',
          description:
            'High-priority air cargo departs from Turkey along fast intercontinental corridors linking major airports across Europe, Africa, Asia, the Middle East, and the Americas.',
          telemetry: 'ORIGIN: TURKEY · GLOBAL AIR CORRIDOR',
        },
        {
          index: '02',
          phase: 'TERMINAL APPROACH',
          title: 'Approaching the Logistics Terminal',
          description:
            'Coordinated ground handling and apron-to-gate handoffs eliminate idle time between origin flight departures and global transit connections.',
          telemetry: 'APPROACH VECTOR · TERMINAL GATE SYNC',
        },
        {
          index: '03',
          phase: 'MARITIME GATEWAY',
          title: 'Transition to International Shipping Port',
          description:
            'Automated quay cranes and structured container yards link Turkish export ports seamlessly with deep-water maritime lanes worldwide.',
          telemetry: 'TURKEY PORT EXPORT · QUAYSIDE OPS',
        },
        {
          index: '04',
          phase: 'GLOBAL OCEAN FREIGHT',
          title: 'Container Vessel Transporting Cargo',
          description:
            'Full Container Load (FCL) and Less than Container Load (LCL) shipments sail across major international shipping lanes with end-to-end operational clarity.',
          telemetry: 'ORIGIN: TURKEY · GLOBAL FCL / LCL',
        },
        {
          index: '05',
          phase: 'EXPORT WAREHOUSING',
          title: 'Inside the Modern Warehouse',
          description:
            'Structured racking, export consolidation in Turkey, and controlled cargo handling prepare shipments seamlessly for worldwide distribution.',
          telemetry: 'CUTAWAY VIEW · EXPORT CONSOLIDATION',
        },
        {
          index: '06',
          phase: 'GLOBAL MULTIMODAL NETWORK',
          title: 'Worldwide Logistics Network From Turkey',
          description:
            'Air, ocean, road, container, and warehousing disciplines converge into one coordinated supply chain architecture spanning all continents.',
          telemetry: 'GLOBAL · MULTIMODAL NETWORK',
        },
      ],
    },
    services: {
      eyebrow: 'CORE CAPABILITIES',
      headline: 'Every Shipment. Every Destination.',
      subtitle:
        'Five specialized operational disciplines engineered to work independently or as a unified multimodal supply chain.',
      learnMore: 'Learn More',
      requestServiceQuote: 'Request a Quote for This Service',
      modalClose: 'Close service details',
      modalCapabilitiesLabel: 'Key Operational Scope',
      modalFlowLabel: 'Execution Architecture',
      cutawayExterior: 'Exterior Shell',
      cutawayInterior: 'Cutaway View',
      interactiveBadge: '3D · INTERACTIVE',
      items: [
        {
          id: 'air',
          code: '01 / AIR FREIGHT',
          category: 'International Air Freight',
          headline: 'Speed Without Compromise.',
          description:
            'Designed for time-critical supply chains where precision routing, predictable transit schedules, and careful cargo handling are non-negotiable.',
          features: [
            'International air cargo transportation',
            'Time-sensitive shipments',
            'Airport-to-airport logistics',
            'Customized freight solutions',
          ],
          detailOverview:
            'OVAL GLOBAL coordinates dedicated international air cargo movements tailored to shipment urgency, dimensional profile, and destination handling requirements.',
          detailWorkflow: [
            'Shipment specification review and optimal air corridor routing',
            'Export documentation coordination and airport terminal handover',
            'Flight uplift monitoring and arrival airport customs readiness',
            'Controlled airport-to-airport release or door-to-door continuation',
          ],
          quoteServiceValue: 'Air Freight',
          interactiveHint: 'Scroll-synchronized 3D freighter with live flight path vectors',
        },
        {
          id: 'ocean',
          code: '02 / OCEAN FREIGHT',
          category: 'Ocean Freight & Maritime Lines',
          headline: 'Across Oceans. Beyond Expectations.',
          description:
            'Scalable maritime container transportation structured around dependable sailing coordination, cargo integrity, and port-to-port operational clarity.',
          features: [
            'Full Container Load — FCL',
            'Less than Container Load — LCL',
            'International container transportation',
            'Port-to-port logistics',
          ],
          detailOverview:
            'From dedicated containers for high-volume commercial freight to consolidated LCL capacity for flexible inventory replenishment, our ocean freight operations keep maritime supply chains steady.',
          detailWorkflow: [
            'Container equipment planning (FCL) or consolidation scheduling (LCL)',
            'Origin port drayage, container loading, and vessel booking coordination',
            'Maritime transit oversight across international shipping lanes',
            'Destination port arrival coordination, deconsolidation, and handover',
          ],
          quoteServiceValue: 'Ocean Freight',
          interactiveHint: 'Live GLSL ocean wake with top-down container vessel',
        },
        {
          id: 'road',
          code: '03 / ROAD FREIGHT',
          category: 'International & Intermodal Road Freight',
          headline: 'Direct Overland Precision. Door to Port.',
          description:
            'Dependable Full Truckload (FTL), Less-Than-Truckload (LTL), and port-to-door inland trucking connecting Turkish production hubs seamlessly with maritime ports, air cargo terminals, and regional cross-border routes.',
          features: [
            'Full Truckload (FTL) & Less-Than-Truckload (LTL) freight',
            'International road corridors & cross-border transit',
            'Port, airport & export warehouse intermodal drayage',
            'Temperature-controlled, express & project road transport',
          ],
          detailOverview:
            'OVAL GLOBAL orchestrates reliable overland transportation from factory gates across Turkey directly to international borders, export ports, and air freight terminals—ensuring tight schedule adherence and seamless multimodal handoffs.',
          detailWorkflow: [
            'Cargo load optimization and FTL (13.6m) or LTL vehicle allocation',
            'Scheduled factory pickup, export sealing, and transit documentation',
            'GPS-monitored highway transit and border/port gate coordination',
            'Synchronized delivery to destination warehouses, ports, or airports',
          ],
          quoteServiceValue: 'Road Freight',
          interactiveHint: 'Select FTL, LTL, or intermodal road transport profile below',
        },
        {
          id: 'container',
          code: '04 / CONTAINER SERVICES',
          category: 'Container Logistics & Intermodal Equipment',
          headline: 'Every Container. Engineered for Your Cargo.',
          description:
            'End-to-end ISO container supply, inland drayage, multimodal transfers, and specialized equipment planning tailored to standard, high-cube, temperature-controlled, and out-of-gauge freight.',
          features: [
            '20’ Standard, 40’ Standard & 40’ High Cube ISO units',
            'Reefer (temperature-controlled), Open Top & Flat Rack',
            'Intermodal port-to-door & inland container drayage',
            'Container stuffing, lashing, sealing & terminal handling',
          ],
          detailOverview:
            'OVAL GLOBAL manages the full operational lifecycle of your container equipment—matching exact ISO specifications to cargo weight, volume, and sensitivity while coordinating seamless handoffs between port, road, rail, and warehouse.',
          detailWorkflow: [
            'Cargo cubic volume & weight matching to optimal ISO container type',
            'Empty container positioning, stuffing supervision, and lashing security',
            'Port gate-in, terminal handling, and intermodal transit coordination',
            'Destination container devanning, return management, and final delivery',
          ],
          quoteServiceValue: 'Container Services',
          interactiveHint: 'Inspect ISO container equipment types & standard dimensions',
        },
        {
          id: 'warehousing',
          code: '05 / WAREHOUSING',
          category: 'Warehousing & Storage Solutions',
          headline: 'More Than Storage.',
          description:
            'Modern, structured warehousing engineered for accurate inventory management, streamlined cargo handling, and responsive regional distribution.',
          features: [
            'Storage solutions',
            'Inventory management',
            'Distribution services',
            'Cargo handling',
          ],
          detailOverview:
            'Our warehousing framework transforms static storage into an active link in your supply chain—integrating palletized racking, structured intake, order staging, and dispatch.',
          detailWorkflow: [
            'Structured inbound receiving, inspection, and pallet registration',
            'Zone-based rack allocation and real-time inventory organization',
            'Order consolidation, kitting, labeling, and cargo handling',
            'Scheduled outbound dispatch integrated with air and ocean freight',
          ],
          quoteServiceValue: 'Warehousing',
          interactiveHint: 'Drag architectural cutaway to inspect interior racking & cargo flow',
        },
      ],
      containerSpecs: {
        selectorLabel: 'ISO Equipment Type',
        internalLabel: 'Internal Dimensions',
        volumeLabel: 'Cubic Capacity',
        payloadLabel: 'Typical Max Payload',
        standardNote: 'Reference ISO 668 container dimensions; exact payload limits vary by carrier and route regulations.',
        units: [
          {
            id: '20dc',
            code: "20' DC",
            name: "20' Standard Dry Container",
            internalDims: '5.90 × 2.35 × 2.39 m',
            volume: '33.2 m³',
            maxPayload: '~28,200 kg',
            useCase: 'Ideal for dense, heavy industrial goods, machinery components, and compact commercial shipments.',
          },
          {
            id: '40dc',
            code: "40' DC",
            name: "40' Standard Dry Container",
            internalDims: '12.03 × 2.35 × 2.39 m',
            volume: '67.7 m³',
            maxPayload: '~26,700 kg',
            useCase: 'Balanced high-volume container solution for palletized commercial cargo and general dry freight.',
          },
          {
            id: '40hc',
            code: "40' HC",
            name: "40' High Cube Container",
            internalDims: '12.03 × 2.35 × 2.69 m',
            volume: '76.3 m³',
            maxPayload: '~26,500 kg',
            useCase: 'Extra 30 cm interior height engineered for tall pallets, bulky retail goods, and maximum cubic efficiency.',
          },
          {
            id: 'special',
            code: 'REEFER / OOG',
            name: 'Reefer, Open Top & Flat Rack',
            internalDims: '20’ & 40’ Specialized',
            volume: 'Custom / Climate',
            maxPayload: 'Project Spec',
            useCase: 'Active temperature-controlled cold chain units and open-top/flat-rack equipment for oversized project cargo.',
          },
        ],
      },
    },
    network: {
      eyebrow: 'INTERACTIVE 3D GLOBAL NETWORK',
      headline: 'One Network. A World of Possibilities.',
      description:
        'Explore our worldwide air, ocean, and multimodal trade corridors radiating from Turkey across Europe, Asia, the Middle East, the Americas, and our priority African routes.',
      interactionHint: 'Drag to rotate globe · Click any global or African corridor node to inspect details',
      selectHubPrompt: 'Select Turkey (origin), a global corridor, or a highlighted Africa transfer route below.',
      corridorFilterAll: 'All Corridors',
      corridorFilterAir: 'Air Routes',
      corridorFilterOcean: 'Ocean Lanes',
      corridorLabel: 'Corridor Profile',
      modesLabel: 'Transport Modes',
      corridorBadge: 'Global Trade Corridor',
      hubs: [
        {
          id: 'turkey-med',
          name: 'Turkey — Central Origin Hub',
          region: 'Eurasia Crossroads (Air, Sea & Road)',
          lat: 39.9,
          lon: 32.8,
          corridorType: 'multimodal',
          summary:
            'Central origin and consolidation hub for OVAL GLOBAL—dispatching international air freight, FCL/LCL ocean containers, and FTL/LTL road cargo across every continent.',
          modes: ['Origin: Turkey', 'Air Freight', 'Ocean FCL / LCL', 'Road FTL / LTL'],
        },
        {
          id: 'europe',
          name: 'Europe Trade Corridor',
          region: 'Western & Central Europe',
          lat: 51.9,
          lon: 4.5,
          corridorType: 'multimodal',
          summary:
            'High-frequency overland FTL/LTL trucking, short-sea container lines, and express air cargo linking Turkish manufacturing centers with European distribution hubs.',
          modes: ['Road FTL / LTL', 'Express Air Freight', 'Short-Sea Container'],
        },
        {
          id: 'middle-east',
          name: 'Middle East & Gulf Corridor',
          region: 'GCC & Levant Gateways',
          lat: 25.2,
          lon: 55.3,
          corridorType: 'multimodal',
          summary:
            'Fast maritime, air, and multimodal logistics routes connecting Turkey with major Gulf and Middle Eastern commercial terminals.',
          modes: ['Air Freight', 'Ocean FCL / LCL', 'Project Cargo'],
        },
        {
          id: 'asia-pacific',
          name: 'Asia & Far East Corridor',
          region: 'East & South Asia',
          lat: 31.2,
          lon: 121.5,
          corridorType: 'ocean',
          summary:
            'Long-haul container shipping and priority air cargo corridors bridging major Asian manufacturing ports and aviation hubs with Turkey and beyond.',
          modes: ['Ocean FCL / LCL', 'International Air Cargo', 'Container Services'],
        },
        {
          id: 'americas',
          name: 'Americas Transatlantic Corridor',
          region: 'North & South America',
          lat: 40.7,
          lon: -74.0,
          corridorType: 'air',
          summary:
            'Transatlantic air cargo and containerized maritime links supporting commercial exports and supply chains between Turkey and the Americas.',
          modes: ['International Air Freight', 'Ocean FCL / LCL', 'Customs Coordination'],
        },
        {
          id: 'north-africa',
          name: 'North Africa & Maghreb (Priority)',
          region: 'Priority Africa Transfer Corridor',
          lat: 33.6,
          lon: -7.6,
          corridorType: 'multimodal',
          summary:
            'Priority Mediterranean short-sea container and express air transfer corridor linking Turkish export gateways directly with North Africa and Maghreb ports.',
          modes: ['Priority Africa Lane', 'Ocean FCL / LCL', 'Express Air Freight'],
        },
        {
          id: 'west-africa',
          name: 'West Africa Atlantic (Priority)',
          region: 'Priority Africa Transfer Corridor',
          lat: 6.4,
          lon: 3.4,
          corridorType: 'multimodal',
          summary:
            'High-priority container and air cargo corridor supporting industrial supplies, construction materials, FMCG, and project equipment across West Africa.',
          modes: ['Priority Africa Lane', '20’ / 40’ HC Containers', 'Air Cargo'],
        },
        {
          id: 'east-africa',
          name: 'East Africa & Red Sea (Priority)',
          region: 'Priority Africa Transfer Corridor',
          lat: -4.0,
          lon: 39.7,
          corridorType: 'multimodal',
          summary:
            'Priority Red Sea and Indian Ocean maritime and aviation corridor linking coastal East African gateways with fast-growing inland markets.',
          modes: ['Priority Africa Lane', 'Ocean FCL / LCL', 'Air Freight'],
        },
        {
          id: 'southern-africa',
          name: 'Southern Africa Maritime (Priority)',
          region: 'Priority Africa Transfer Corridor',
          lat: -29.9,
          lon: 31.0,
          corridorType: 'ocean',
          summary:
            'Priority long-haul container and air freight corridor supporting machinery, commercial distribution, and specialized container transport across Southern Africa.',
          modes: ['Priority Africa Lane', 'Ocean Freight', '40’ HC / Reefer'],
        },
      ],
    },
    about: {
      eyebrow: 'ABOUT OVAL GLOBAL',
      headline: 'Built to Move Your Business Forward.',
      lead: 'OVAL GLOBAL is a Turkey-origin global logistics partner connecting every continent—combining worldwide reach with specialized operational expertise across European, Asian, Middle Eastern, American, and priority African trade corridors.',
      bodyPrimary:
        'Modern supply chains demand more than point-to-point transport. They require a logistics architecture where air freight speed, ocean freight scale, and structured warehousing operate in complete alignment.',
      bodySecondary:
        'We approach every shipment with disciplined planning and flexible logistics management—adapting routes, modes, and handling protocols to match the exact rhythm of your business.',
      pillarsTitle: 'Operational Philosophy',
      pillars: [
        {
          code: '01',
          title: 'Operational Precision',
          description:
            'Every milestone—from cargo intake to customs documentation and final release—is structured for clarity and repeatability.',
        },
        {
          code: '02',
          title: 'Customer-Focused Execution',
          description:
            'Dedicated coordination tailored to your shipment profile rather than rigid, one-size-fits-all templates.',
        },
        {
          code: '03',
          title: 'Flexible Multimodal Thinking',
          description:
            'Seamless orchestration across air, ocean, and warehousing disciplines as market conditions and timelines evolve.',
        },
      ],
      statementQuote:
        'Precision in planning. Reliability in motion. Logistics designed around the momentum of your enterprise.',
    },
    certifications: {
      eyebrow: 'OFFICIAL ACCREDITATIONS & LICENSES',
      headline: 'Licensed Authority Across Air, Sea & Multimodal Logistics.',
      subtitle:
        'OVAL GLOBAL operates under internationally recognized aviation accreditation and official Turkish freight forwarding authorization.',
      verifiedLabel: 'OFFICIAL AUTHORIZATION',
      items: [
        {
          id: 'iata',
          badgeCode: 'AVIATION ACCREDITATION',
          title: 'IATA Accredited Agent',
          authority: 'International Air Transport Association',
          description:
            'Recognized under IATA standards for professional international air cargo forwarding, direct airline coordination, and compliant air freight documentation.',
          highlights: [
            'Compliant international air cargo handling & Air Waybill (AWB) execution',
            'Direct coordination with international carrier networks',
            'Adherence to global aviation safety & cargo security standards',
          ],
        },
        {
          id: 'tio',
          badgeCode: 'FREIGHT FORWARDER LICENSE',
          title: 'TİO Authorization Certificate (TİO Belgesi)',
          authority: 'Republic of Türkiye — Authorized Freight Transport Organizer',
          description:
            'Officially authorized Taşıma İşleri Organizatörlüğü (TİO) license certifying OVAL GLOBAL to organize domestic and international multimodal air, ocean, container, and road freight operations from Turkey.',
          highlights: [
            'Legally authorized freight forwarding & multimodal transport organization',
            'Full regulatory compliance for Turkey-origin export shipments',
            'Accountable end-to-end carrier, port, and customs coordination',
          ],
        },
      ],
    },
    whyUs: {
      eyebrow: 'WHY OVAL GLOBAL',
      headline: 'Engineered for Confidence at Every Mile.',
      subtitle:
        'Four foundational commitments that guide every shipment we plan, coordinate, and deliver.',
      items: [
        {
          index: '01',
          title: 'Global Connectivity',
          description:
            'Coordinated international air and maritime logistics frameworks built to link suppliers, ports, airports, and distribution centers smoothly.',
        },
        {
          index: '02',
          title: 'Reliable Operations',
          description:
            'Disciplined scheduling, careful cargo handling, and proactive operational communication from origin pickup to destination arrival.',
        },
        {
          index: '03',
          title: 'Tailored Logistics Solutions',
          description:
            'Flexible freight strategies shaped around your cargo dimensions, transit urgency, container requirements, and storage workflows.',
        },
        {
          index: '04',
          title: 'Customer-Focused Service',
          description:
            'Direct, responsive logistics specialists committed to clear visibility, timely updates, and practical problem-solving.',
        },
      ],
    },
    process: {
      eyebrow: 'LOGISTICS PROCESS',
      headline: 'From Inquiry to Final Delivery.',
      subtitle:
        'A clear, structured four-stage workflow designed to eliminate friction across international borders.',
      steps: [
        {
          number: '01',
          title: 'Request a Quote',
          description:
            'Share your origin, destination, cargo specifications, and target timeline to receive a structured logistics proposal.',
          tag: 'SPECIFICATION',
        },
        {
          number: '02',
          title: 'Plan Your Shipment',
          description:
            'Our team aligns air, ocean, or warehousing capacity, optimal routing, and documentation requirements.',
          tag: 'ROUTING',
        },
        {
          number: '03',
          title: 'Transportation and Handling',
          description:
            'Cargo moves through vetted air terminals, maritime ports, and structured warehouse environments with continuous oversight.',
          tag: 'IN TRANSIT',
        },
        {
          number: '04',
          title: 'Final Delivery',
          description:
            'Coordinated arrival clearance, deconsolidation if required, and dependable handover at the destination.',
          tag: 'HANDOVER',
        },
      ],
    },
    quote: {
      eyebrow: 'GET A QUOTE',
      headline: 'Your Next Destination Starts Here.',
      subtitle:
        'Provide your shipment parameters below. Our logistics planning structure captures everything needed for air freight, ocean freight, or warehousing quotations.',
      fields: {
        fullName: 'Full Name',
        companyName: 'Company Name',
        email: 'Email Address',
        phone: 'Phone Number',
        serviceType: 'Service Type',
        origin: 'Origin',
        destination: 'Destination',
        cargoWeight: 'Cargo Weight',
        cargoDimensions: 'Cargo Dimensions',
        additionalDetails: 'Additional Details',
      },
      placeholders: {
        fullName: 'Alex Morgan',
        companyName: 'Meridian Industrial Ltd.',
        email: 'alex.morgan@company.com',
        phone: '+1 (555) 014-8920',
        origin: 'Turkey — City, Port, or Airport (e.g., Istanbul / Mersin / Izmir)',
        destination: 'Global Destination (e.g., Rotterdam, Lagos, Dubai, New York, Shanghai)',
        cargoWeight: 'e.g., 1,250 kg',
        cargoDimensions: 'e.g., 120 × 80 × 100 cm (4 pallets)',
        additionalDetails:
          'Incoterms, target readiness date, special handling, or storage requirements...',
      },
      servicePlaceholder: 'Select a service type...',
      serviceOptions: {
        air: 'Air Freight',
        ocean: 'Ocean Freight',
        road: 'Road Freight',
        container: 'Container Services',
        warehousing: 'Warehousing',
        other: 'Other Logistics Services',
      },
      submitButton: 'Submit Quote Request',
      submittingButton: 'Validating & Sending...',
      validation: {
        required: 'This field is required.',
        invalidEmail: 'Please enter a valid email address.',
        invalidPhone: 'Please enter a valid phone number.',
        fixErrors: 'Please review the highlighted fields before continuing.',
        requiredNote: '* Required fields (Full Name, Email & Service Type)',
        cooldownError:
          'Multiple requests were submitted in a short period. Please try again shortly or reach us via WhatsApp.',
        hourlyLimitError:
          'Multiple requests were submitted in a short period. Please try again later or reach us via WhatsApp.',
        duplicateError:
          'An identical quote request was already submitted recently. Please update your details or contact us via WhatsApp.',
        botError:
          'Verification failed. Please complete the form manually and try again.',
        recaptchaRequired: 'Please complete the security verification.',
        recaptchaFailed: 'Security verification failed. Please try again.',
        securityBadge: 'Protected against duplicate submissions & automated spam',
        waitSecondsButton: 'Wait {seconds}s',
      },
      responses: {
        directTitle: 'Your Quote Request Is Ready',
        directMessage:
          'Your shipment details have been verified and formatted. Choose WhatsApp or Email below to send your request directly to our operations desk.',
        directSummaryLabel: 'Shipment Summary',
        sendWhatsAppButton: 'Send via WhatsApp',
        sendEmailButton: 'Send via Email',
        resetButton: 'New Quote Request',
        liveSuccessTitle: 'Quote Request Accepted',
        liveSuccessMessage:
          'Your quote request has been received by the OVAL GLOBAL operations desk.',
        liveErrorTitle: 'Submission Could Not Be Completed',
        liveErrorMessage:
          'We could not complete your request right now. Please verify your connection and try again.',
      },
      containerCaption: 'INTERACTIVE 3D CONTAINER UNIT',
      containerSpec: 'ISO 40FT HIGH CUBE · DRAG TO INSPECT',
      containerSwatches: {
        groupLabel: 'Container color finish',
        royal: 'Royal Blue',
        navy: 'Deep Navy',
        white: 'Pure White',
      },
    },
    footer: {
      intro:
        'OVAL GLOBAL delivers structured Turkey-origin international air freight, ocean container transportation, road freight, and modern warehousing solutions built for global commerce across all continents.',
      navigationTitle: 'Navigation',
      servicesTitle: 'Services',
      contactTitle: 'Contact & Headquarters',
      followTitle: 'Connect',
      addressLabel: 'Headquarters',
      addressValue: 'Aksaray, İnkılap Cd. No: 24/1, 34096 Fatih/İstanbul',
      openInMaps: 'Open in Google Maps',
      emailValue: 'info@ovalglobal.com.tr',
      whatsappDirectLabel: 'WhatsApp Business Support Desk',
      privacyPolicy: 'Privacy Policy',
      termsConditions: 'Terms and Conditions',
      copyright: '© {year} OVAL GLOBAL. All rights reserved.',
      legalModal: {
        privacyTitle: 'Privacy Policy',
        privacyBody: [
          'OVAL GLOBAL LOJİSTİK protects the confidentiality of contact details and shipment specifications shared through our digital channels.',
          'Information provided via quote requests or direct communication channels is processed solely to evaluate freight routes, prepare commercial proposals, and coordinate international logistics operations.',
          'For inquiries regarding personal data processing or deletion requests, please contact our Istanbul headquarters directly.',
        ],
        termsTitle: 'Terms and Conditions',
        termsBody: [
          'Access to and use of the OVAL GLOBAL LOJİSTİK website are subject to applicable international freight forwarding regulations and Turkish commercial law.',
          'Transit routes, equipment specifications, and service descriptions presented on this website provide an overview of our air, ocean, container, and warehousing capabilities.',
          'Final transit schedules, freight tariffs, and carriage conditions are confirmed exclusively through written commercial agreements and booking confirmations.',
        ],
        close: 'Close',
      },
    },
    whatsapp: {
      buttonLabel: 'WhatsApp',
      title: 'WhatsApp Business',
      subtitle: 'Select the service you would like info on',
      closeAria: 'Close WhatsApp menu',
      items: [
        {
          id: 'container',
          label: 'Container Transportation',
          prefill: 'Hello OVAL GLOBAL, I would like information regarding Container Transportation from Turkey.',
        },
        {
          id: 'air',
          label: 'Air Freight',
          prefill: 'Hello OVAL GLOBAL, I would like information regarding Air Freight from Turkey.',
        },
        {
          id: 'road',
          label: 'Road Freight',
          prefill: 'Hello OVAL GLOBAL, I would like information regarding Road Freight (FTL / LTL) from Turkey.',
        },
        {
          id: 'warehousing',
          label: 'Warehousing & Contract Logistics',
          prefill: 'Hello OVAL GLOBAL, I would like information regarding Warehousing and Contract Logistics.',
        },
        {
          id: 'general',
          label: 'General Info & Support',
          prefill: 'Hello OVAL GLOBAL, I would like general information and logistics support.',
        },
      ],
    },
  },
  tr: {
    meta: {
      title: 'OVAL GLOBAL LOJİSTİK — Küresel Hava, Deniz, Karayolu, Konteyner ve Depolama Çözümleri',
      description:
        'Türkiye merkezli uluslararası hava kargo, denizyolu, karayolu, ISO konteyner taşımacılığı ve modern depolama çözümleriyle tüm dünyaya kesintisiz lojistik.',
    },
    loading: {
      label: 'OVAL GLOBAL',
      sublabel: '3B Lojistik Deneyimi Hazırlanıyor',
    },
    nav: {
      home: 'Ana Sayfa',
      about: 'Hakkımızda',
      services: 'Hizmetler',
      calculator: 'Hesaplama',
      network: 'Küresel Ağ',
      contact: 'İletişim',
      getQuote: 'Teklif Al',
      openMenu: 'Gezinme menüsünü aç',
      closeMenu: 'Gezinme menüsünü kapat',
      skipToContent: 'Ana içeriğe geç',
    },
    hero: {
      eyebrow: 'KÜRESEL LOJİSTİK. SINIRSIZ BAĞLANTI.',
      headlineLine1Prefix: 'Dünyayı Birbirine ',
      headlineLine1Highlight: 'Bağlıyoruz.',
      headlineLine2Prefix: 'Sınırların Ötesine ',
      headlineLine2Highlight: 'Teslim Ediyoruz.',
      description:
        'Türkiye merkezli uluslararası hava kargo, denizyolu konteyner taşımacılığı, karayolu ve ihracat depolama çözümleriyle Avrupa, Afrika, Asya, Orta Doğu ve Amerika’ya kesintisiz lojistik.',
      primaryCta: 'Teklif Al',
      secondaryCta: 'Hizmetlerimizi Keşfet',
      scrollIndicator: 'Yolculuğu başlatmak için kaydırın',
      sceneCaption: 'Gerçek Zamanlı 3B Mimari Görselleştirme — Hava, Deniz ve Terminal Operasyonları',
      webglFallbackTitle: 'Etkileşimli 3B Görünüm Kullanılamıyor',
      webglFallbackDesc:
        'Cihazınızda veya tarayıcınızda WebGL devre dışı. Yüksek netlikte mimari görseller sunuluyor.',
    },
    journey: {
      eyebrow: 'UÇTAN UCA LOJİSTİK AKIŞI',
      sectionTitle: 'Pistten Son Teslimata Kadar Kesintisiz Tek Bir Koreografi.',
      progressLabel: 'Yolculuk Aşaması',
      chapters: [
        {
          index: '01',
          phase: 'KÜRESEL HAVA KARGO KORİDORU',
          title: 'Uçuş Halindeki Kargo Uçağı',
          description:
            'Türkiye çıkışlı zaman kritik hava kargo gönderileri; Avrupa, Afrika, Asya, Orta Doğu ve Amerika’nın başlıca havalimanlarına uzanan hızlı hatlarda ilerler.',
          telemetry: 'ÇIKIŞ: TÜRKİYE · KÜRESEL HAVA KORİDORU',
        },
        {
          index: '02',
          phase: 'TERMİNAL YAKLAŞMASI',
          title: 'Lojistik Terminaline Yaklaşım',
          description:
            'Koordineli yer hizmetleri ve apron-kapı geçişleri, çıkış uçuşlarıyla uluslararası aktarmalar arasındaki bekleme süresini ortadan kaldırır.',
          telemetry: 'YAKLAŞMA VEKTÖRÜ · TERMİNAL SENKRONU',
        },
        {
          index: '03',
          phase: 'DENİZ LİMANI GEÇİŞİ',
          title: 'Uluslararası Limana Entegrasyon',
          description:
            'Rıhtım vinçleri ve düzenli konteyner sahaları, Türkiye ihracat limanlarını tüm dünyaya uzanan derin su deniz hatlarıyla kusursuzca bağlar.',
          telemetry: 'TÜRKİYE LİMAN ÇIKIŞI · RIHTIM OPERASYONU',
        },
        {
          index: '04',
          phase: 'KÜRESEL DENİZYOLU TAŞIMACILIĞI',
          title: 'Konteyner Gemisi ile Deniz Taşıması',
          description:
            'Türkiye’den yüklenen Komple (FCL) ve Parsiyel (LCL) konteynerler, dünyanın tüm ana ticaret limanlarına uçtan uca görünürlükle ulaşır.',
          telemetry: 'ÇIKIŞ: TÜRKİYE · KÜRESEL FCL / LCL',
        },
        {
          index: '05',
          phase: 'İHRACAT DEPOLAMA',
          title: 'Modern Depo İç Yapısı',
          description:
            'Düzenli raf sistemleri, Türkiye’de ihracat konsolidasyonu ve kontrollü yük elleçleme süreçleri küresel gönderilerinizi sevkiyata hazırlar.',
          telemetry: 'MİMARİ KESİT · İHRACAT KONSOLİDASYONU',
        },
        {
          index: '06',
          phase: 'KÜRESEL MULTİMODAL AĞ',
          title: 'Türkiye Merkezli Küresel Lojistik Ağı',
          description:
            'Hava, deniz, karayolu, konteyner ve depolama disiplinleri, Türkiye’den tüm kıtalara yayılan tek bir koordineli tedarik zincirinde birleşir.',
          telemetry: 'KÜRESEL · MULTİMODAL AĞ',
        },
      ],
    },
    services: {
      eyebrow: 'TEMEL HİZMETLER',
      headline: 'Her Gönderi. Her Destinasyon.',
      subtitle:
        'Bağımsız olarak veya bütünleşik bir multimodal tedarik zinciri halinde çalışmak üzere tasarlanmış beş uzman operasyon alanı.',
      learnMore: 'Detaylı İncele',
      requestServiceQuote: 'Bu Hizmet İçin Teklif İste',
      modalClose: 'Hizmet detaylarını kapat',
      modalCapabilitiesLabel: 'Operasyonel Kapsam',
      modalFlowLabel: 'Uygulama Mimarisi',
      cutawayExterior: 'Dış Cephe Görünümü',
      cutawayInterior: 'Mimari Kesit Görünümü',
      interactiveBadge: '3B · ETKİLEŞİMLİ',
      items: [
        {
          id: 'air',
          code: '01 / HAVA KARGO',
          category: 'Uluslararası Hava Kargo',
          headline: 'Ödün Vermeyen Hız.',
          description:
            'Hassas rota planlaması, öngörülebilir transit süreleri ve özenli yük elleçlemesinin kritik olduğu zaman duyarlı tedarik zincirleri için tasarlandı.',
          features: [
            'Uluslararası hava kargo taşımacılığı',
            'Zaman kritik gönderiler',
            'Havalimanından havalimanına lojistik',
            'Özel navlun çözümleri',
          ],
          detailOverview:
            'OVAL GLOBAL; gönderi aciliyetine, boyut profiline ve varış noktası gereksinimlerine göre özelleştirilmiş uluslararası hava kargo süreçlerini koordine eder.',
          detailWorkflow: [
            'Gönderi özelliklerinin analizi ve en uygun hava koridoru seçimi',
            'İhracat evrak koordinasyonu ve havalimanı kargo terminali teslimi',
            'Uçuş yükleme takibi ve varış havalimanı gümrük hazırlığı',
            'Kontrollü havalimanı teslimi veya kapıya kadar devam operasyonu',
          ],
          quoteServiceValue: 'Air Freight',
          interactiveHint: 'Canlı uçuş vektörleriyle kaydırmaya senkronize 3B kargo uçağı',
        },
        {
          id: 'ocean',
          code: '02 / DENİZYOLU',
          category: 'Denizyolu Taşımacılığı',
          headline: 'Okyanusların Ötesinde. Beklentilerin Üzerinde.',
          description:
            'Güvenilir sefer koordinasyonu, yük bütünlüğü ve limandan limana operasyonel netlik üzerine kurulu ölçeklenebilir denizyolu taşımacılığı.',
          features: [
            'Komple Konteyner Yükü — FCL',
            'Parsiyel Konteyner Yükü — LCL',
            'Uluslararası deniz hattı taşımacılığı',
            'Limandan limana lojistik',
          ],
          detailOverview:
            'Yüksek hacimli ticari yükler için komple konteynerlerden esnek stok yenileme için parsiyel LCL kapasitesine kadar denizyolu operasyonlarımız tedarik zincirinizi dengede tutar.',
          detailWorkflow: [
            'Konteyner ekipman planlaması (FCL) veya konsolidasyon takvimi (LCL)',
            'Çıkış limanı taşıması, yükleme ve gemi rezervasyon koordinasyonu',
            'Uluslararası deniz hatları boyunca sefer takibi',
            'Varış limanı koordinasyonu, konteyner açılımı ve teslimat',
          ],
          quoteServiceValue: 'Ocean Freight',
          interactiveHint: 'Canlı GLSL deniz dalgası ve kuşbakışı konteyner gemisi',
        },
        {
          id: 'road',
          code: '03 / KARAYOLU',
          category: 'Uluslararası ve İntermodal Karayolu Taşımacılığı',
          headline: 'Kapıdan Limana Kesintisiz Karayolu Gücü.',
          description:
            'Türkiye’deki üretim merkezlerini uluslararası sınır kapılarına, ihracat limanlarına ve hava kargo terminallerine güvenle bağlayan Komple (FTL), Parsiyel (LTL) ve intermodal karayolu taşımacılığı.',
          features: [
            'Komple TIR (FTL) ve Parsiyel / Grupaj (LTL) taşımacılık',
            'Uluslararası karayolu hatları ve sınır geçiş koordinasyonu',
            'Liman, havalimanı ve depo bağlantılı intermodal kara taşıması',
            'Isı kontrollü (frigo), ekspres ve proje bazlı karayolu çözümleri',
          ],
          detailOverview:
            'OVAL GLOBAL, fabrika çıkışından liman kapılarına ve uluslararası varış noktalarına kadar tüm karayolu süreçlerini zamanında teslimat, düzenli araç planlaması ve TİO yetkisi güvencesiyle yönetir.',
          detailWorkflow: [
            'Yük hacmine göre Komple 13.60 m TIR (FTL) veya Parsiyel (LTL) araç planlaması',
            'Fabrika yüklemesi, ihracat mühürleme ve taşıma evrakı koordinasyonu',
            'Güzergâh boyunca araç takibi, sınır ve liman kapısı ön bildirim süreçleri',
            'Liman, havalimanı, depo veya alıcı kapısında zamanında teslimat',
          ],
          quoteServiceValue: 'Road Freight',
          interactiveHint: 'Aşağıdan FTL, LTL veya intermodal karayolu profilini inceleyin',
        },
        {
          id: 'container',
          code: '04 / KONTEYNER',
          category: 'Konteyner Hizmetleri ve Ekipman Yönetimi',
          headline: 'Her Yük İçin Doğru Konteyner Mimarisi.',
          description:
            'Standart, High Cube, ısı kontrollü (Reefer) ve proje tipi özel ekipmanlar için uçtan uca ISO konteyner tedariği, liman içi taşıma, sabitleme (lashing) ve intermodal konteyner lojistiği.',
          features: [
            '20’ Standart, 40’ Standart ve 40’ High Cube ISO ekipmanlar',
            'Reefer (soğuk zincir), Open Top ve Flat Rack özel konteynerler',
            'Limandan kapıya ve kara içi intermodal konteyner taşımacılığı',
            'Konteyner yükleme, sabitleme (lashing), mühürleme ve terminal yönetimi',
          ],
          detailOverview:
            'OVAL GLOBAL, yükünüzün ağırlık, hacim ve hassasiyet profiline en uygun ISO konteyner tipini belirleyerek liman, kara, demiryolu ve depo arasındaki tüm konteyner operasyonunu tek elden koordine eder.',
          detailWorkflow: [
            'Yük hacmi ve ağırlığına göre en verimli ISO konteyner tipinin seçimi',
            'Boş konteyner pozisyonlama, yükleme kontrolü ve lashing güvenliği',
            'Liman kapı girişi, terminal elleçleme ve intermodal aktarma yönetimi',
            'Varış noktasında boşaltma, boş konteyner iade ve teslimat koordinasyonu',
          ],
          quoteServiceValue: 'Container Services',
          interactiveHint: 'ISO konteyner tiplerini ve standart ölçülerini inceleyin',
        },
        {
          id: 'warehousing',
          code: '05 / DEPOLAMA',
          category: 'Depolama ve Stok Çözümleri',
          headline: 'Depolamadan Daha Fazlası.',
          description:
            'Doğru envanter yönetimi, düzenli yük elleçleme ve hızlı bölgesel dağıtım için tasarlanmış modern depolama altyapısı.',
          features: [
            'Depolama çözümleri',
            'Envanter yönetimi',
            'Dağıtım hizmetleri',
            'Yük elleçleme',
          ],
          detailOverview:
            'Depolama yaklaşımımız statik stok alanlarını tedarik zincirinizin aktif bir halkasına dönüştürür; paletli raf yönetimi, düzenli kabul, sipariş hazırlama ve sevkiyatı bütünleştirir.',
          detailWorkflow: [
            'Yapılandırılmış mal kabul, kontrol ve palet kayıt süreçleri',
            'Bölge bazlı raf yerleştirme ve düzenli envanter takibi',
            'Sipariş konsolidasyonu, etiketleme ve yük elleçleme',
            'Hava ve deniz taşımacılığına entegre planlı çıkış sevkiyatı',
          ],
          quoteServiceValue: 'Warehousing',
          interactiveHint: 'İç raf düzenini ve yük akışını görmek için mimari kesiti sürükleyin',
        },
      ],
      containerSpecs: {
        selectorLabel: 'ISO Konteyner Tipi',
        internalLabel: 'İç Ölçüler',
        volumeLabel: 'Hacim Kapasitesi',
        payloadLabel: 'Tipik Maks. Yük',
        standardNote: 'Referans ISO 668 standart ölçüleridir; kesin yükleme limitleri hat ve rota kurallarına göre değişebilir.',
        units: [
          {
            id: '20dc',
            code: "20' DC",
            name: "20' Standart Kuru Yük Konteyneri",
            internalDims: '5.90 × 2.35 × 2.39 m',
            volume: '33.2 m³',
            maxPayload: '~28.200 kg',
            useCase: 'Ağır sanayi ürünleri, makine parçaları ve yoğun ağırlıklı ticari yükler için ideal çözüm.',
          },
          {
            id: '40dc',
            code: "40' DC",
            name: "40' Standart Kuru Yük Konteyneri",
            internalDims: '12.03 × 2.35 × 2.39 m',
            volume: '67.7 m³',
            maxPayload: '~26.700 kg',
            useCase: 'Paletli genel ticari ürünler ve yüksek hacimli kuru yük taşımaları için dengeli çözüm.',
          },
          {
            id: '40hc',
            code: "40' HC",
            name: "40' High Cube Konteyner",
            internalDims: '12.03 × 2.35 × 2.69 m',
            volume: '76.3 m³',
            maxPayload: '~26.500 kg',
            useCase: 'Ekstra 30 cm iç yükseklik ile yüksek paletli ürünler ve maksimum hacim verimliliği sağlar.',
          },
          {
            id: 'special',
            code: 'REEFER / ÖZEL',
            name: 'Reefer, Open Top ve Flat Rack',
            internalDims: '20’ & 40’ Özel Ekipman',
            volume: 'Isı Kontrollü / Gabari Dışı',
            maxPayload: 'Proje Bazlı',
            useCase: 'Soğuk zincir gerektiren hassas ürünler ve üstten/yandan yüklenen gabari dışı proje yükleri için.',
          },
        ],
      },
    },
    network: {
      eyebrow: 'ETKİLEŞİMLİ 3B KÜRESEL LOJİSTİK AĞI',
      headline: 'Tek Bir Ağ. Sınırsız Küresel Olanaklar.',
      description:
        'Türkiye merkezli uluslararası hava kargo, denizyolu konteyner ve intermodal hatlarımızın Avrupa, Asya, Orta Doğu, Amerika ve öncelikli Afrika transfer koridorlarına nasıl bağlandığını 3B dünya küresi üzerinde keşfedin.',
      interactionHint: 'Küreyi döndürmek için sürükleyin · Herhangi bir küresel veya Afrika koridor noktasına tıklayın',
      selectHubPrompt: '3B küre üzerinden veya aşağıdan Türkiye (merkez), küresel bir bölge ya da altın vurgulu Afrika transfer hattını seçin.',
      corridorFilterAll: 'Tüm Koridorlar',
      corridorFilterAir: 'Hava Hatları',
      corridorFilterOcean: 'Deniz Hatları',
      corridorLabel: 'Koridor Profili',
      modesLabel: 'Taşıma Modları',
      corridorBadge: 'Küresel Ticaret Koridoru',
      hubs: [
        {
          id: 'turkey-med',
          name: 'Türkiye — Ana Çıkış Merkezi',
          region: 'Avrasya Kavşağı (Hava, Deniz ve Kara)',
          lat: 39.9,
          lon: 32.8,
          corridorType: 'multimodal',
          summary:
            'OVAL GLOBAL uluslararası operasyonlarının merkezi. Türkiye’den hava kargo, FCL/LCL konteyner ve FTL/LTL karayolu yükleri dünyanın tüm kıtalarına sevk edilir.',
          modes: ['Çıkış: Türkiye', 'Hava Kargo', 'Denizyolu FCL / LCL', 'Karayolu FTL / LTL'],
        },
        {
          id: 'europe',
          name: 'Avrupa Ticaret Koridoru',
          region: 'Batı ve Orta Avrupa',
          lat: 51.9,
          lon: 4.5,
          corridorType: 'multimodal',
          summary:
            'Türkiye üretim merkezlerini Avrupa dağıtım ağlarına bağlayan yüksek frekanslı FTL/LTL karayolu, kısa mesafe denizyolu ve ekspres hava kargo hattı.',
          modes: ['Karayolu FTL / LTL', 'Ekspres Hava Kargo', 'Kısa Mesafe Konteyner'],
        },
        {
          id: 'middle-east',
          name: 'Orta Doğu ve Körfez Koridoru',
          region: 'Körfez ve Levant Kapıları',
          lat: 25.2,
          lon: 55.3,
          corridorType: 'multimodal',
          summary:
            'Türkiye’yi Körfez ve Orta Doğu’nun önde gelen liman ve hava kargo terminallerine bağlayan hızlı deniz, hava ve proje taşımacılığı hattı.',
          modes: ['Hava Kargo', 'Denizyolu FCL / LCL', 'Proje Lojistiği'],
        },
        {
          id: 'asia-pacific',
          name: 'Asya ve Uzak Doğu Koridoru',
          region: 'Doğu ve Güney Asya',
          lat: 31.2,
          lon: 121.5,
          corridorType: 'ocean',
          summary:
            'Asya’nın ana sanayi limanları ve havalimanlarıyla Türkiye arasında düzenli konteyner hatları ve öncelikli hava kargo bağlantıları.',
          modes: ['Denizyolu FCL / LCL', 'Uluslararası Hava Kargo', 'Konteyner Hizmetleri'],
        },
        {
          id: 'americas',
          name: 'Amerika Transatlantik Koridoru',
          region: 'Kuzey ve Güney Amerika',
          lat: 40.7,
          lon: -74.0,
          corridorType: 'air',
          summary:
            'Türkiye ile Kuzey ve Güney Amerika ticaret merkezleri arasında transatlantik hava kargo ve denizyolu konteyner taşımacılığı.',
          modes: ['Uluslararası Hava Kargo', 'Denizyolu FCL / LCL', 'Gümrük Koordinasyonu'],
        },
        {
          id: 'north-africa',
          name: 'Kuzey Afrika ve Mağrip (Öncelikli)',
          region: 'Öncelikli Afrika Transfer Koridoru',
          lat: 33.6,
          lon: -7.6,
          corridorType: 'multimodal',
          summary:
            'Akdeniz limanlarını Mağrip ve Kuzey Afrika’nın ticaret kapılarına hızlı deniz taşımacılığı ve ekspres hava kargo ile bağlayan öncelikli transfer koridoru.',
          modes: ['Öncelikli Afrika Hattı', 'Denizyolu FCL / LCL', 'Ekspres Hava Kargo'],
        },
        {
          id: 'west-africa',
          name: 'Batı Afrika Atlantik (Öncelikli)',
          region: 'Öncelikli Afrika Transfer Koridoru',
          lat: 6.4,
          lon: 3.4,
          corridorType: 'multimodal',
          summary:
            'Sanayi ürünleri, inşaat malzemeleri, hızlı tüketim ve proje ekipmanları için Batı Afrika liman ve havalimanlarına uzanan öncelikli lojistik koridoru.',
          modes: ['Öncelikli Afrika Hattı', '20’ / 40’ HC Konteyner', 'Hava Kargo'],
        },
        {
          id: 'east-africa',
          name: 'Doğu Afrika ve Kızıldeniz (Öncelikli)',
          region: 'Öncelikli Afrika Transfer Koridoru',
          lat: -4.0,
          lon: 39.7,
          corridorType: 'multimodal',
          summary:
            'Kızıldeniz ve Hint Okyanusu derin su limanları ile hava kargo terminallerini Doğu Afrika ticaret merkezlerine bağlayan öncelikli koridor.',
          modes: ['Öncelikli Afrika Hattı', 'Denizyolu FCL / LCL', 'Hava Kargo'],
        },
        {
          id: 'southern-africa',
          name: 'Güney Afrika Denizyolu (Öncelikli)',
          region: 'Öncelikli Afrika Transfer Koridoru',
          lat: -29.9,
          lon: 31.0,
          corridorType: 'ocean',
          summary:
            'Güney Afrika pazarları için ağır makine, ticari dağıtım ve özel konteyner taşımacılığını destekleyen öncelikli uzun mesafe hattı.',
          modes: ['Öncelikli Afrika Hattı', 'Denizyolu', '40’ HC / Reefer'],
        },
      ],
    },
    about: {
      eyebrow: 'OVAL GLOBAL HAKKINDA',
      headline: 'İşinizi İleriye Taşımak İçin Tasarlandı.',
      lead: 'OVAL GLOBAL; Türkiye merkezli küresel lojistik çözüm ortağı olarak Avrupa, Asya, Orta Doğu, Amerika ve öncelikli Afrika koridorlarında operasyonel hassasiyet ve güvenilir teslimat sunar.',
      bodyPrimary:
        'Modern tedarik zincirleri yalnızca bir noktadan diğerine taşımadan fazlasını gerektirir. Hava kargo hızının, denizyolu ölçeğinin ve düzenli depolamanın tam uyum içinde çalıştığı bir lojistik mimari ister.',
      bodySecondary:
        'Her gönderiye disiplinli planlama ve esnek lojistik yönetimiyle yaklaşır; rotaları, taşıma modlarını ve elleçleme süreçlerini işinizin ritmine göre şekillendiririz.',
      pillarsTitle: 'Operasyonel Yaklaşım',
      pillars: [
        {
          code: '01',
          title: 'Operasyonel Hassasiyet',
          description:
            'Yük kabulünden evrak koordinasyonuna ve son teslime kadar her adım netlik ve süreklilik için kurgulanır.',
        },
        {
          code: '02',
          title: 'Müşteri Odaklı Uygulama',
          description:
            'Tek tip şablonlar yerine gönderi profilinize özel olarak yapılandırılmış koordinasyon süreçleri.',
        },
        {
          code: '03',
          title: 'Esnek Multimodal Mimari',
          description:
            'Değişen pazar koşulları ve zaman hedeflerine göre hava, deniz ve depolama disiplinlerinin uyumlu yönetimi.',
        },
      ],
      statementQuote:
        'Planlamada hassasiyet. Hareket halinde güvenilirlik. İşletmenizin ivmesine göre tasarlanmış lojistik.',
    },
    certifications: {
      eyebrow: 'YETKİ BELGELERİMİZ VE AKREDİTASYONLAR',
      headline: 'Hava, Deniz ve Multimodal Lojistikte Yetkili Güvence.',
      subtitle:
        'OVAL GLOBAL LOJİSTİK, uluslararası havacılık akreditasyonu ve Türkiye Cumhuriyeti resmi taşıma işleri organizatörlüğü yetki belgesiyle faaliyet gösterir.',
      verifiedLabel: 'RESMİ YETKİ BELGESİ',
      items: [
        {
          id: 'iata',
          badgeCode: 'ULUSLARARASI HAVACILIK AKREDİTASYONU',
          title: 'IATA Yetkili Acentesi (IATA Accredited Agent)',
          authority: 'International Air Transport Association',
          description:
            'Uluslararası Hava Taşımacılığı Birliği (IATA) standartları kapsamında uluslararası hava kargo organizasyonu, havayolu koordinasyonu ve evrak süreçlerinde akredite yetkinlik.',
          highlights: [
            'Uluslararası standartlarda hava kargo ve konşimento (AWB) operasyonları',
            'Küresel havayolu ağlarıyla doğrudan ve güvenilir koordinasyon',
            'Uluslararası havacılık güvenliği ve yük emniyeti uyumluluğu',
          ],
        },
        {
          id: 'tio',
          badgeCode: 'TAŞIMA İŞLERİ ORGANİZATÖRLÜĞÜ',
          title: 'TİO Yetki Belgesi',
          authority: 'T.C. Ulaştırma ve Altyapı Bakanlığı Yetkili Taşıma Organizatörü',
          description:
            'Türkiye çıkışlı yurt içi ve uluslararası hava, denizyolu, konteyner ve karayolu taşımacılığı organizasyonu yapmaya yetkili resmi Taşıma İşleri Organizatörlüğü (TİO) belgesi.',
          highlights: [
            'Yasal yetkili uluslararası taşıma işleri organizatörlüğü',
            'Türkiye çıkışlı ihracat sevkiyatlarında tam mevzuat uyumu',
            'Liman, havalimanı ve multimodal aktarmalarda kurumsal sorumluluk',
          ],
        },
      ],
    },
    whyUs: {
      eyebrow: 'NEDEN OVAL GLOBAL',
      headline: 'Her Kilometrede Güven İçin Tasarlandı.',
      subtitle:
        'Planladığımız, koordine ettiğimiz ve teslim ettiğimiz her gönderiye yön veren dört temel ilkemiz.',
      items: [
        {
          index: '01',
          title: 'Küresel Bağlantı',
          description:
            'Tedarikçileri, limanları, havalimanlarını ve dağıtım merkezlerini akıcı biçimde birbirine bağlayan uluslararası hava ve deniz lojistik çerçevesi.',
        },
        {
          index: '02',
          title: 'Güvenilir Operasyonlar',
          description:
            'Çıkış noktasından varış teslimatına kadar disiplinli zamanlama, özenli yük elleçleme ve proaktif operasyonel iletişim.',
        },
        {
          index: '03',
          title: 'Size Özel Lojistik Çözümleri',
          description:
            'Yük boyutlarınıza, transit aciliyetinize, konteyner ihtiyacınıza ve depolama akışınıza göre uyarlanmış esnek taşıma stratejileri.',
        },
        {
          index: '04',
          title: 'Müşteri Odaklı Hizmet',
          description:
            'Net görünürlük, zamanında bilgilendirme ve pratik çözüm üretimine odaklanan doğrudan erişilebilir lojistik uzmanlığı.',
        },
      ],
    },
    process: {
      eyebrow: 'LOJİSTİK SÜRECİ',
      headline: 'Talepten Son Teslimata.',
      subtitle:
        'Uluslararası sınırlar arasında aksaklıkları en aza indirmek için yapılandırılmış dört aşamalı iş akışı.',
      steps: [
        {
          number: '01',
          title: 'Teklif Talep Edin',
          description:
            'Çıkış, varış, yük ölçüleri ve hedef zaman çizelgenizi paylaşarak size özel lojistik teklifinizi oluşturun.',
          tag: 'ANALİZ',
        },
        {
          number: '02',
          title: 'Gönderinizi Planlayın',
          description:
            'Ekibimiz hava, deniz veya depolama kapasitesini, en verimli rotayı ve evrak akışını koordine eder.',
          tag: 'ROTA PLANI',
        },
        {
          number: '03',
          title: 'Taşıma ve Elleçleme',
          description:
            'Yükünüz havalimanı terminalleri, deniz limanları ve modern depo alanlarından sürekli gözetimle geçer.',
          tag: 'TRANSİT',
        },
        {
          number: '04',
          title: 'Son Teslimat',
          description:
            'Koordineli varış süreçleri, gerektiğinde ayrıştırma ve varış noktasında güvenilir teslimat.',
          tag: 'TESLİMAT',
        },
      ],
    },
    quote: {
      eyebrow: 'TEKLİF ALIN',
      headline: 'Bir Sonraki Destinasyonunuz Burada Başlar.',
      subtitle:
        'Gönderi detaylarınızı aşağıda paylaşın. Formumuz hava kargo, denizyolu ve depolama teklifleri için gerekli tüm teknik parametreleri toplar.',
      fields: {
        fullName: 'Ad Soyad',
        companyName: 'Şirket Adı',
        email: 'E-posta Adresi',
        phone: 'Telefon Numarası',
        serviceType: 'Hizmet Türü',
        origin: 'Çıkış Noktası',
        destination: 'Varış Noktası',
        cargoWeight: 'Yük Ağırlığı',
        cargoDimensions: 'Yük Boyutları',
        additionalDetails: 'Ek Detaylar',
      },
      placeholders: {
        fullName: 'Deniz Yılmaz',
        companyName: 'Meridyen Endüstri A.Ş.',
        email: 'deniz.yilmaz@sirket.com',
        phone: '+90 (555) 014 89 20',
        origin: 'Türkiye — Şehir, Liman veya Havalimanı (ör. İstanbul / Mersin / İzmir)',
        destination: 'Varış Noktası (ör. Rotterdam, Lagos, Dubai, New York, Şanghay)',
        cargoWeight: 'ör. 1.250 kg',
        cargoDimensions: 'ör. 120 × 80 × 100 cm (4 palet)',
        additionalDetails:
          'Incoterms, hedef hazır olma tarihi, özel elleçleme veya depolama talepleri...',
      },
      servicePlaceholder: 'Hizmet türü seçiniz...',
      serviceOptions: {
        air: 'Hava Kargo',
        ocean: 'Denizyolu Taşımacılığı',
        road: 'Karayolu Taşımacılığı',
        container: 'Konteyner Hizmetleri',
        warehousing: 'Depolama',
        other: 'Diğer Lojistik Hizmetleri',
      },
      submitButton: 'Teklif Talebini Gönder',
      submittingButton: 'Hazırlanıyor ve Gönderiliyor...',
      validation: {
        required: 'Bu alan zorunludur.',
        invalidEmail: 'Lütfen geçerli bir e-posta adresi girin.',
        invalidPhone: 'Lütfen geçerli bir telefon numarası girin.',
        fixErrors: 'Devam etmeden önce vurgulanan alanları kontrol edin.',
        requiredNote: '* Zorunlu alanlar (Ad Soyad, E-posta ve Hizmet Türü)',
        cooldownError:
          'Kısa süre içinde birden fazla talep oluşturuldu. Lütfen biraz sonra tekrar deneyin veya WhatsApp üzerinden ulaşın.',
        hourlyLimitError:
          'Kısa süre içinde birden fazla talep oluşturuldu. Lütfen daha sonra tekrar deneyin veya WhatsApp üzerinden ulaşın.',
        duplicateError:
          'Aynı gönderi bilgileriyle yakın zamanda bir talep zaten iletildi. Farklı bir talep için bilgileri güncelleyebilirsiniz.',
        botError:
          'Doğrulama tamamlanamadı. Lütfen formu manuel olarak doldurup tekrar deneyin.',
        recaptchaRequired: 'Lütfen güvenlik doğrulamasını tamamlayın.',
        recaptchaFailed: 'Güvenlik doğrulaması başarısız oldu. Lütfen tekrar deneyin.',
        securityBadge: 'Spam ve tekrarlı gönderim koruması aktiftir',
        waitSecondsButton: '{seconds} sn bekleyin',
      },
      responses: {
        directTitle: 'Teklif Talebiniz Gönderime Hazır',
        directMessage:
          'Gönderi bilgileriniz doğrulandı ve özetlendi. Operasyon ekibimize doğrudan iletmek için aşağıdan WhatsApp veya E-posta kanalını seçebilirsiniz.',
        directSummaryLabel: 'Gönderi Özeti',
        sendWhatsAppButton: 'WhatsApp ile Gönder',
        sendEmailButton: 'E-posta ile Gönder',
        resetButton: 'Yeni Teklif Formu',
        liveSuccessTitle: 'Teklif Talebiniz Alındı',
        liveSuccessMessage:
          'Teklif talebiniz OVAL GLOBAL operasyon ekibimize başarıyla iletildi.',
        liveErrorTitle: 'Gönderim Tamamlanamadı',
        liveErrorMessage:
          'Talebiniz şu anda iletilemedi. Lütfen bağlantınızı kontrol edip tekrar deneyin.',
      },
      containerCaption: 'ETKİLEŞİMLİ 3B KONTEYNER ÜNİTESİ',
      containerSpec: 'ISO 40FT HIGH CUBE · İNCELEMEK İÇİN SÜRÜKLEYİN',
      containerSwatches: {
        groupLabel: 'Konteyner renk seçimi',
        royal: 'Kraliyet Mavisi',
        navy: 'Koyu Lacivert',
        white: 'Saf Beyaz',
      },
    },
    footer: {
      intro:
        'OVAL GLOBAL; Türkiye merkezli uluslararası hava kargo, denizyolu, karayolu, konteyner taşımacılığı ve modern depolama çözümleriyle tüm dünyada ticarete güç verir.',
      navigationTitle: 'Gezinme',
      servicesTitle: 'Hizmetler',
      contactTitle: 'İletişim ve Merkez Ofis',
      followTitle: 'Sosyal Medya',
      addressLabel: 'Merkez Ofis',
      addressValue: 'Aksaray, İnkılap Cd. No: 24/1, 34096 Fatih/İstanbul',
      openInMaps: 'Google Haritalar’da aç',
      emailValue: 'info@ovalglobal.com.tr',
      whatsappDirectLabel: 'WhatsApp Business Destek Hattı',
      privacyPolicy: 'Gizlilik Politikası',
      termsConditions: 'Kullanım Koşulları',
      copyright: '© {year} OVAL GLOBAL. Tüm hakları saklıdır.',
      legalModal: {
        privacyTitle: 'Gizlilik Politikası',
        privacyBody: [
          'OVAL GLOBAL LOJİSTİK, dijital iletişim kanallarımız üzerinden paylaşılan iletişim ve gönderi bilgilerinin gizliliğini korumayı taahhüt eder.',
          'Teklif formları ve doğrudan iletişim kanalları aracılığıyla iletilen bilgiler yalnızca rota planlaması, navlun teklifi hazırlama ve uluslararası lojistik operasyonlarının koordinasyonu amacıyla değerlendirilir.',
          'Kişisel verilerinizin işlenmesine ilişkin tüm talepleriniz için İstanbul merkez ofisimizle doğrudan iletişime geçebilirsiniz.',
        ],
        termsTitle: 'Kullanım Koşulları',
        termsBody: [
          'OVAL GLOBAL LOJİSTİK web sitesine erişim ve site kullanımı yürürlükteki uluslararası taşımacılık mevzuatı ve Türkiye Cumhuriyeti ticaret hukuku hükümlerine tabidir.',
          'Web sitesinde yer alan güzergâhlar, ekipman ölçüleri ve hizmet içerikleri hava kargo, denizyolu, konteyner ve depolama operasyonlarımız hakkında genel bilgilendirme sunar.',
          'Kesin transit süreleri, navlun tarifeleri ve taşıma koşulları yalnızca yazılı ticari sözleşmeler ve rezervasyon onayları ile kesinlik kazanır.',
        ],
        close: 'Kapat',
      },
    },
    whatsapp: {
      buttonLabel: 'WhatsApp',
      title: 'WhatsApp Business',
      subtitle: 'Bilgi almak istediğiniz hizmeti seçin',
      closeAria: 'WhatsApp menüsünü kapat',
      items: [
        {
          id: 'container',
          label: 'Konteyner Taşımacılığı',
          prefill: 'Merhaba OVAL GLOBAL, Türkiye çıkışlı Konteyner Taşımacılığı hakkında bilgi almak istiyorum.',
        },
        {
          id: 'air',
          label: 'Hava Kargo',
          prefill: 'Merhaba OVAL GLOBAL, Türkiye çıkışlı Hava Kargo hizmeti hakkında bilgi almak istiyorum.',
        },
        {
          id: 'road',
          label: 'Karayolu Taşımacılığı',
          prefill: 'Merhaba OVAL GLOBAL, Karayolu Taşımacılığı (FTL / LTL) hizmeti hakkında bilgi almak istiyorum.',
        },
        {
          id: 'warehousing',
          label: 'Depolama ve Kontrat Lojistiği',
          prefill: 'Merhaba OVAL GLOBAL, Depolama ve Kontrat Lojistiği hakkında bilgi almak istiyorum.',
        },
        {
          id: 'general',
          label: 'Genel Bilgi ve Destek',
          prefill: 'Merhaba OVAL GLOBAL, lojistik hizmetleriniz hakkında genel bilgi ve destek almak istiyorum.',
        },
      ],
    },
  },
  fr: {
    meta: {
      title: 'OVAL GLOBAL LOJİSTİK — Logistique Mondiale | Fret Aérien, Maritime, Routier, Conteneurs & Entreposage',
      description:
        'Solutions mondiales de fret aérien, maritime, routier, conteneurs ISO et entreposage au départ de la Turquie vers l’Europe, l’Afrique, l’Asie, le Moyen-Orient et les Amériques.',
    },
    loading: {
      label: 'OVAL GLOBAL',
      sublabel: 'Initialisation de l’expérience logistique 3D',
    },
    nav: {
      home: 'Accueil',
      about: 'À propos',
      services: 'Services',
      calculator: 'Calculateur',
      network: 'Réseau Global',
      contact: 'Contact',
      getQuote: 'Demander un devis',
      openMenu: 'Ouvrir le menu de navigation',
      closeMenu: 'Fermer le menu de navigation',
      skipToContent: 'Aller au contenu principal',
    },
    hero: {
      eyebrow: 'LOGISTIQUE MONDIALE. POSSIBILITÉS ILLIMITÉES.',
      headlineLine1Prefix: 'Connecter le ',
      headlineLine1Highlight: 'Monde.',
      headlineLine2Prefix: 'Livrer ',
      headlineLine2Highlight: 'Au-delà des Frontières.',
      description:
        'Fret aérien international, transport maritime de conteneurs, transport routier et entreposage au départ de la Turquie pour les chaînes d’approvisionnement mondiales.',
      primaryCta: 'Demander un devis',
      secondaryCta: 'Découvrir nos services',
      scrollIndicator: 'Faites défiler pour lancer le parcours',
      sceneCaption: 'Visualisation 3D Architecturale — Opérations Aériennes, Maritimes & Terminaux',
      webglFallbackTitle: 'Aperçu 3D Interactif Indisponible',
      webglFallbackDesc:
        'WebGL est désactivé sur votre appareil ou navigateur. Affichage d’une présentation architecturale haute netteté.',
    },
    journey: {
      eyebrow: 'CHAÎNE LOGISTIQUE DE BOUT EN BOUT',
      sectionTitle: 'Une Chorégraphie Fluide de la Piste à la Destination Finale.',
      progressLabel: 'Séquence du parcours',
      chapters: [
        {
          index: '01',
          phase: 'CORRIDOR AÉRIEN TURQUIE → AFRIQUE',
          title: 'Avion-Cargo en Vol',
          description:
            'Les expéditions aériennes prioritaires partent de Turquie sur des liaisons rapides reliant directement les principaux aéroports africains.',
          telemetry: 'ORIGINE : TURQUIE · CORRIDOR AÉRIEN AFRIQUE',
        },
        {
          index: '02',
          phase: 'APPROCHE TERMINAL',
          title: 'Approche du Terminal Logistique',
          description:
            'Une manutention coordonnée élimine les temps morts entre le départ de Turquie et l’acheminement vers l’Afrique.',
          telemetry: 'VECTEUR D’APPROCHE · SYNCHRO TERMINAL',
        },
        {
          index: '03',
          phase: 'PORTAIL MARITIME',
          title: 'Transition vers le Port Maritime',
          description:
            'Les portiques de quai et parcs à conteneurs relient les ports d’exportation turcs aux lignes maritimes en eau profonde vers l’Afrique.',
          telemetry: 'EXPORT PORTUAIRE TURQUIE · OPÉRATIONS QUAI',
        },
        {
          index: '04',
          phase: 'FRET MARITIME TURQUIE → AFRIQUE',
          title: 'Porte-Conteneurs en Mer',
          description:
            'Les expéditions FCL (conteneur complet) et LCL (groupage) partent de Turquie vers les ports d’Afrique du Nord, de l’Ouest, de l’Est et Australe.',
          telemetry: 'ORIGINE : TURQUIE · FCL / LCL AFRIQUE',
        },
        {
          index: '05',
          phase: 'ENTREPOSAGE EXPORT',
          title: 'Au Cœur de l’Entrepôt Moderne',
          description:
            'Rayonnages structurés, consolidation export en Turquie et manutention maîtrisée préparent vos marchandises pour l’Afrique et le monde.',
          telemetry: 'COUPE ARCHITECTURALE · CONSOLIDATION EXPORT',
        },
        {
          index: '06',
          phase: 'RÉSEAU TURQUIE → AFRIQUE',
          title: 'Réseau Logistique Turquie–Afrique & Global',
          description:
            'Fret aérien, maritime, conteneurs et entreposage convergent en une architecture unifiée rayonnant de la Turquie vers toute l’Afrique.',
          telemetry: 'TURQUIE → AFRIQUE · RÉSEAU MULTIMODAL',
        },
      ],
    },
    services: {
      eyebrow: 'EXPERTISES CLÉS',
      headline: 'Chaque Expédition. Chaque Destination.',
      subtitle:
        'Cinq disciplines opérationnelles spécialisées conçues pour fonctionner ensemble ou de manière autonome dans une chaîne logistique unifiée.',
      learnMore: 'En savoir plus',
      requestServiceQuote: 'Demander un devis pour ce service',
      modalClose: 'Fermer les détails du service',
      modalCapabilitiesLabel: 'Périmètre Opérationnel',
      modalFlowLabel: 'Architecture d’Exécution',
      cutawayExterior: 'Enveloppe Extérieure',
      cutawayInterior: 'Vue en Coupe',
      interactiveBadge: '3D · INTERACTIF',
      items: [
        {
          id: 'air',
          code: '01 / FRET AÉRIEN',
          category: 'Fret Aérien International',
          headline: 'La Vitesse Sans Compromis.',
          description:
            'Conçu pour les expéditions urgentes où la précision des routes, la fiabilité des délais et la sécurité de la manutention sont primordiales.',
          features: [
            'Transport international de fret aérien',
            'Expéditions urgentes et prioritaires',
            'Logistique d’aéroport à aéroport',
            'Solutions de fret sur mesure',
          ],
          detailOverview:
            'OVAL GLOBAL coordonne des expéditions aériennes internationales au départ de la Turquie adaptées à l’urgence, aux dimensions et aux exigences de destination.',
          detailWorkflow: [
            'Analyse des spécifications de la cargaison et sélection du corridor aérien optimal',
            'Coordination documentaire export et remise au terminal cargo aéroportuaire',
            'Suivi de l’embarquement et préparation douanière à l’aéroport d’arrivée',
            'Mise à disposition contrôlée aéroport à aéroport ou livraison finale',
          ],
          quoteServiceValue: 'Air Freight',
          interactiveHint: 'Avion-cargo 3D synchronisé au défilement avec flux aériens',
        },
        {
          id: 'ocean',
          code: '02 / FRET MARITIME',
          category: 'Fret Maritime & Lignes Océaniques',
          headline: 'Au-delà des Océans. Au-delà des Attentes.',
          description:
            'Transport maritime de conteneurs évolutif reposant sur des départs fiables, l’intégrité des marchandises et une visibilité port à port.',
          features: [
            'Conteneur Complet — FCL',
            'Groupage Maritime — LCL',
            'Transport maritime international',
            'Logistique de port à port',
          ],
          detailOverview:
            'Des conteneurs dédiés pour les volumes industriels au groupage LCL flexible, nos opérations maritimes sécurisent vos flux vers l’Afrique et au-delà.',
          detailWorkflow: [
            'Planification d’équipement (FCL) ou calendrier de consolidation (LCL)',
            'Pré-acheminement portuaire, empotage et réservation maritime',
            'Suivi du transit maritime sur les principales routes océaniques',
            'Coordination à l’arrivée au port de destination, dépotage et remise',
          ],
          quoteServiceValue: 'Ocean Freight',
          interactiveHint: 'Vue aérienne maritime avec porte-conteneurs et reflets WebGL',
        },
        {
          id: 'road',
          code: '03 / TRANSPORT ROUTIER',
          category: 'Transport Routier International & Intermodal',
          headline: 'Précision Routière. De l’Usine au Port.',
          description:
            'Transport routier fiable en camion complet (FTL), groupage (LTL) et traction portuaire reliant les bassins industriels turcs aux ports maritimes, aéroports cargo et corridors transfrontaliers.',
          features: [
            'Camion Complet (FTL 13,60 m) et Groupage Partiel (LTL)',
            'Liaisons routières internationales et coordination frontalière',
            'Pré-acheminement intermodal vers ports, aéroports et entrepôts',
            'Transport routier frigorifique, express et fret projet',
          ],
          detailOverview:
            'OVAL GLOBAL orchestre des liaisons routières ponctuelles depuis les sites de production en Turquie jusqu’aux ports export, terminaux aériens et destinations régionales sous licence officielle TİO.',
          detailWorkflow: [
            'Optimisation du chargement et affectation de véhicule FTL ou LTL',
            'Enlèvement usine planifié, plombage export et documentation CMR',
            'Suivi routier continu et coordination des passages portuaires ou frontaliers',
            'Livraison synchronisée au port, à l’aéroport, en entrepôt ou chez le destinataire',
          ],
          quoteServiceValue: 'Road Freight',
          interactiveHint: 'Sélectionnez un profil routier FTL, LTL ou intermodal ci-dessous',
        },
        {
          id: 'container',
          code: '04 / CONTENEURS',
          category: 'Services Conteneurs & Équipements ISO',
          headline: 'Chaque Conteneur. Pensé Pour Votre Cargaison.',
          description:
            'Fourniture complète de conteneurs ISO, traction portuaire, transferts intermodaux et équipements spéciaux pour marchandises standard, frigorifiques ou hors gabarit.',
          features: [
            'Unités ISO 20’ Standard, 40’ Standard et 40’ High Cube',
            'Reefer (température dirigée), Open Top et Flat Rack',
            'Transport intermodal port à porte et traction terrestre',
            'Empotage, saisissage (lashing), plombage et manutention terminale',
          ],
          detailOverview:
            'OVAL GLOBAL pilote l’ensemble du cycle opérationnel de vos conteneurs en associant l’équipement ISO exact au poids, au volume et aux exigences de votre cargaison.',
          detailWorkflow: [
            'Sélection du type de conteneur ISO optimal selon volume et charge',
            'Positionnement du conteneur vide, supervision d’empotage et lashing',
            'Entrée au terminal portuaire, manutention et transit intermodal',
            'Dépotage à destination, gestion du retour vide et livraison finale',
          ],
          quoteServiceValue: 'Container Services',
          interactiveHint: 'Explorez les types de conteneurs ISO et dimensions standards',
        },
        {
          id: 'warehousing',
          code: '05 / ENTREPOSAGE',
          category: 'Entreposage & Logistique Contractuelle',
          headline: 'Bien Plus Que du Stockage.',
          description:
            'Entreposage moderne et structuré conçu pour une gestion précise des stocks, la consolidation export et une distribution fluide.',
          features: [
            'Solutions de stockage sécurisées',
            'Gestion des stocks et inventaire',
            'Services de consolidation et distribution',
            'Manutention spécialisée des marchandises',
          ],
          detailOverview:
            'Notre infrastructure d’entreposage transforme le stockage en maillon actif de votre chaîne logistique : réception palettisée, préparation export et expédition.',
          detailWorkflow: [
            'Réception entrante structurée, contrôle qualité et enregistrement palettes',
            'Allocation en rayonnages par zones et suivi d’inventaire rigoureux',
            'Consolidation de commandes, étiquetage et préparation export',
            'Expédition planifiée intégrée au fret aérien et maritime',
          ],
          quoteServiceValue: 'Warehousing',
          interactiveHint: 'Faites glisser la coupe architecturale pour inspecter l’intérieur',
        },
      ],
      containerSpecs: {
        selectorLabel: 'Type d’Équipement ISO',
        internalLabel: 'Dimensions Internes',
        volumeLabel: 'Capacité Cubique',
        payloadLabel: 'Charge Utile Typique',
        standardNote: 'Dimensions standards ISO 668 à titre indicatif ; les limites exactes dépendent des compagnies et réglementations.',
        units: [
          {
            id: '20dc',
            code: "20' DC",
            name: "Conteneur 20' Dry Standard",
            internalDims: '5,90 × 2,35 × 2,39 m',
            volume: '33,2 m³',
            maxPayload: '~28 200 kg',
            useCase: 'Idéal pour les marchandises industrielles lourdes, pièces mécaniques et expéditions denses.',
          },
          {
            id: '40dc',
            code: "40' DC",
            name: "Conteneur 40' Dry Standard",
            internalDims: '12,03 × 2,35 × 2,39 m',
            volume: '67,7 m³',
            maxPayload: '~26 700 kg',
            useCase: 'Solution équilibrée à grand volume pour marchandises palettisées et fret commercial général.',
          },
          {
            id: '40hc',
            code: "40' HC",
            name: "Conteneur 40' High Cube",
            internalDims: '12,03 × 2,35 × 2,69 m',
            volume: '76,3 m³',
            maxPayload: '~26 500 kg',
            useCase: '30 cm de hauteur intérieure supplémentaire pour palettes hautes et volume maximal.',
          },
          {
            id: 'special',
            code: 'REEFER / SPÉCIAL',
            name: 'Reefer, Open Top & Flat Rack',
            internalDims: '20’ & 40’ Spécialisés',
            volume: 'Dirigé / Hors Gabarit',
            maxPayload: 'Selon Projet',
            useCase: 'Chaîne du froid sous température dirigée et cargaisons industrielles hors gabarit.',
          },
        ],
      },
    },
    network: {
      eyebrow: 'RÉSEAU LOGISTIQUE MONDIAL 3D',
      headline: 'Un Réseau. Un Monde de Possibilités.',
      description:
        'Découvrez nos corridors aériens, maritimes et multimodaux au départ de la Turquie vers l’Europe, l’Asie, le Moyen-Orient, les Amériques et nos axes prioritaires africains.',
      interactionHint: 'Faites glisser pour pivoter le globe · Cliquez sur un corridor mondial ou africain',
      selectHubPrompt: 'Sélectionnez la Turquie (hub central), un corridor mondial ou un axe prioritaire africain ci-dessous.',
      corridorFilterAll: 'Tous les Corridors',
      corridorFilterAir: 'Routes Aériennes',
      corridorFilterOcean: 'Lignes Maritimes',
      corridorLabel: 'Profil du Corridor',
      modesLabel: 'Modes de Transport',
      corridorBadge: 'Corridor Mondial',
      hubs: [
        {
          id: 'turkey-med',
          name: 'Turquie — Hub d’Origine Central',
          region: 'Carrefour Eurasie (Air, Mer & Route)',
          lat: 39.9,
          lon: 32.8,
          corridorType: 'multimodal',
          summary:
            'Hub central des opérations OVAL GLOBAL : consolidation et expédition en fret aérien, conteneurs FCL/LCL et routier FTL/LTL vers tous les continents.',
          modes: ['Origine : Turquie', 'Fret Aérien', 'FCL / LCL Maritime', 'Routier FTL / LTL'],
        },
        {
          id: 'europe',
          name: 'Corridor Commercial Europe',
          region: 'Europe Occidentale & Centrale',
          lat: 51.9,
          lon: 4.5,
          corridorType: 'multimodal',
          summary:
            'Liaisons routières FTL/LTL, lignes maritimes courtes et fret aérien express reliant les centres industriels turcs aux hubs européens.',
          modes: ['Routier FTL / LTL', 'Fret Aérien Express', 'Conteneur Maritime'],
        },
        {
          id: 'middle-east',
          name: 'Corridor Moyen-Orient & Golfe',
          region: 'Golfe & Levant',
          lat: 25.2,
          lon: 55.3,
          corridorType: 'multimodal',
          summary:
            'Routes maritimes, aériennes et multimodales rapides reliant la Turquie aux grands terminaux commerciaux du Golfe et du Moyen-Orient.',
          modes: ['Fret Aérien', 'Maritime FCL / LCL', 'Fret Projet'],
        },
        {
          id: 'asia-pacific',
          name: 'Corridor Asie & Extrême-Orient',
          region: 'Asie de l’Est & du Sud',
          lat: 31.2,
          lon: 121.5,
          corridorType: 'ocean',
          summary:
            'Lignes maritimes conteneurisées long-courriers et fret aérien prioritaire reliant les grands ports asiatiques à la Turquie et au monde.',
          modes: ['Maritime FCL / LCL', 'Fret Aérien International', 'Services Conteneurs'],
        },
        {
          id: 'americas',
          name: 'Corridor Transatlantique Amériques',
          region: 'Amérique du Nord & du Sud',
          lat: 40.7,
          lon: -74.0,
          corridorType: 'air',
          summary:
            'Liaisons aériennes et maritimes transatlantiques accompagnant les flux commerciaux entre la Turquie et le continent américain.',
          modes: ['Fret Aérien International', 'Maritime FCL / LCL', 'Coordination Douanière'],
        },
        {
          id: 'north-africa',
          name: 'Afrique du Nord & Maghreb (Prioritaire)',
          region: 'Corridor Prioritaire Afrique',
          lat: 33.6,
          lon: -7.6,
          corridorType: 'multimodal',
          summary:
            'Corridor maritime méditerranéen et aérien express reliant directement les ports turcs aux places commerciales du Maghreb.',
          modes: ['Axe Prioritaire Afrique', 'Maritime FCL / LCL', 'Fret Aérien Express'],
        },
        {
          id: 'west-africa',
          name: 'Afrique de l’Ouest Atlantique (Prioritaire)',
          region: 'Corridor Prioritaire Afrique',
          lat: 6.4,
          lon: 3.4,
          corridorType: 'multimodal',
          summary:
            'Corridor prioritaire conteneurs et aérien desservant les ports et aéroports d’Afrique de l’Ouest pour l’industrie et le commerce.',
          modes: ['Axe Prioritaire Afrique', 'Conteneurs 20’ / 40’ HC', 'Fret Aérien'],
        },
        {
          id: 'east-africa',
          name: 'Afrique de l’Est & Mer Rouge (Prioritaire)',
          region: 'Corridor Prioritaire Afrique',
          lat: -4.0,
          lon: 39.7,
          corridorType: 'multimodal',
          summary:
            'Corridor prioritaire Mer Rouge et Océan Indien reliant les terminaux côtiers d’Afrique de l’Est aux pôles économiques intérieurs.',
          modes: ['Axe Prioritaire Afrique', 'Maritime FCL / LCL', 'Fret Aérien'],
        },
        {
          id: 'southern-africa',
          name: 'Afrique Australe Maritime (Prioritaire)',
          region: 'Corridor Prioritaire Afrique',
          lat: -29.9,
          lon: 31.0,
          corridorType: 'ocean',
          summary:
            'Corridor prioritaire long-courrier dédié aux équipements industriels, à la distribution et aux conteneurs spéciaux vers l’Afrique Australe.',
          modes: ['Axe Prioritaire Afrique', 'Fret Maritime', '40’ HC / Reefer'],
        },
      ],
    },
    about: {
      eyebrow: 'À PROPOS D’OVAL GLOBAL',
      headline: 'Conçu Pour Faire Avancer Votre Entreprise.',
      lead: 'OVAL GLOBAL est un partenaire logistique mondial basé en Turquie reliant tous les continents — conjuguant portée internationale et expertise dédiée sur l’Europe, l’Asie, le Moyen-Orient, les Amériques et nos axes prioritaires africains.',
      bodyPrimary:
        'Les chaînes d’approvisionnement modernes exigent bien plus qu’un simple transport : elles nécessitent une architecture où fret aérien, fret maritime, gestion de conteneurs et entreposage agissent en parfaite harmonie.',
      bodySecondary:
        'Nous abordons chaque expédition avec une planification rigoureuse et une gestion flexible — adaptant les itinéraires, modes et protocoles au rythme exact de votre activité.',
      pillarsTitle: 'Philosophie Opérationnelle',
      pillars: [
        {
          code: '01',
          title: 'Précision Opérationnelle',
          description:
            'Chaque étape — de la réception à la documentation export jusqu’à la livraison finale — est structurée avec clarté.',
        },
        {
          code: '02',
          title: 'Exécution Orientée Client',
          description:
            'Une coordination dédiée adaptée au profil spécifique de votre cargaison plutôt que des schémas rigides.',
        },
        {
          code: '03',
          title: 'Approche Multimodale Agile',
          description:
            'Orchestration fluide entre aérien, maritime, conteneurs et entreposage selon l’évolution de vos délais.',
        },
      ],
      statementQuote:
        'Précision dans la planification. Fiabilité en mouvement. Une logistique conçue autour de l’élan de votre entreprise.',
    },
    certifications: {
      eyebrow: 'ACCRÉDITATIONS & LICENCES OFFICIELLES',
      headline: 'Autorité Certifiée en Fret Aérien, Maritime & Multimodal.',
      subtitle:
        'OVAL GLOBAL opère sous accréditation aérienne internationale IATA et licence officielle turque d’organisateur de transport (TİO).',
      verifiedLabel: 'AUTORISATION OFFICIELLE',
      items: [
        {
          id: 'iata',
          badgeCode: 'ACCRÉDITATION AÉRIENNE',
          title: 'Agent Accrédité IATA (IATA Accredited Agent)',
          authority: 'International Air Transport Association',
          description:
            'Accrédité selon les standards IATA pour l’organisation professionnelle du fret aérien international, la coordination directe avec les compagnies aériennes et la conformité documentaire.',
          highlights: [
            'Traitement du fret aérien et lettres de transport aérien (LTA / AWB) conformes',
            'Coordination directe avec les réseaux aériens internationaux',
            'Respect rigoureux des normes mondiales de sûreté aérienne',
          ],
        },
        {
          id: 'tio',
          badgeCode: 'LICENCE COMMISSIONNAIRE DE TRANSPORT',
          title: 'Certificat d’Autorisation TİO (TİO Belgesi)',
          authority: 'République de Turquie — Organisateur de Transport Agréé',
          description:
            'Licence officielle turque TİO (Taşıma İşleri Organizatörlüğü) habilitant OVAL GLOBAL à organiser le transport multimodal aérien, maritime, conteneurisé et terrestre au départ de la Turquie.',
          highlights: [
            'Commissionnaire de transport multimodal légalement agréé en Turquie',
            'Conformité réglementaire complète pour les exportations vers l’Afrique',
            'Coordination responsable portuaire, aéroportuaire et douanière',
          ],
        },
      ],
    },
    whyUs: {
      eyebrow: 'POURQUOI OVAL GLOBAL',
      headline: 'Pensé Pour Votre Confiance à Chaque Kilomètre.',
      subtitle:
        'Quatre engagements fondamentaux qui guident chaque expédition que nous planifions, coordonnons et livrons.',
      items: [
        {
          index: '01',
          title: 'Connectivité Globale',
          description:
            'Cadres logistiques aériens et maritimes reliant fluidement fournisseurs, ports, aéroports et centres de distribution.',
        },
        {
          index: '02',
          title: 'Opérations Fiables',
          description:
            'Planification disciplinée, manutention soignée et communication proactive du chargement jusqu’à l’arrivée.',
        },
        {
          index: '03',
          title: 'Solutions Sur Mesure',
          description:
            'Stratégies de fret adaptées aux dimensions de vos marchandises, à votre urgence, à vos conteneurs et à vos besoins de stockage.',
        },
        {
          index: '04',
          title: 'Service Orienté Client',
          description:
            'Des spécialistes logistiques réactifs engagés sur une visibilité claire et des réponses concrètes.',
        },
      ],
    },
    process: {
      eyebrow: 'PROCESSUS LOGISTIQUE',
      headline: 'De la Demande à la Livraison Finale.',
      subtitle:
        'Un parcours structuré en quatre étapes conçu pour éliminer les frictions aux frontières internationales.',
      steps: [
        {
          number: '01',
          title: 'Demander un Devis',
          description:
            'Partagez votre origine, destination, spécifications de cargaison et calendrier souhaité pour recevoir une proposition structurée.',
          tag: 'ANALYSE',
        },
        {
          number: '02',
          title: 'Planifier l’Expédition',
          description:
            'Notre équipe aligne capacités aériennes, maritimes, conteneurs ou entreposage, itinéraire optimal et documents export.',
          tag: 'ROUTAGE',
        },
        {
          number: '03',
          title: 'Transport et Manutention',
          description:
            'Votre cargaison transite par des terminaux aériens, ports maritimes et entrepôts modernes sous suivi continu.',
          tag: 'EN TRANSIT',
        },
        {
          number: '04',
          title: 'Livraison Finale',
          description:
            'Coordination à l’arrivée, dégroupage si nécessaire et remise fiable à destination.',
          tag: 'LIVRAISON',
        },
      ],
    },
    quote: {
      eyebrow: 'DEMANDER UN DEVIS',
      headline: 'Votre Prochaine Destination Commence Ici.',
      subtitle:
        'Renseignez les paramètres de votre expédition ci-dessous pour vos demandes de fret aérien, maritime, conteneurs ou entreposage au départ de la Turquie.',
      fields: {
        fullName: 'Nom Complet',
        companyName: 'Société',
        email: 'Adresse E-mail',
        phone: 'Numéro de Téléphone',
        serviceType: 'Type de Service',
        origin: 'Origine',
        destination: 'Destination',
        cargoWeight: 'Poids de la Cargaison',
        cargoDimensions: 'Dimensions de la Cargaison',
        additionalDetails: 'Détails Complémentaires',
      },
      placeholders: {
        fullName: 'Camille Laurent',
        companyName: 'Méridien Industrie SAS',
        email: 'camille.laurent@entreprise.com',
        phone: '+33 6 00 00 00 00',
        origin: 'Turquie — Ville, Port ou Aéroport (ex. Istanbul / Mersin / Izmir)',
        destination: 'Destination Mondiale (ex. Rotterdam, Abidjan, Dubaï, New York, Shanghai)',
        cargoWeight: 'ex. 1 250 kg',
        cargoDimensions: 'ex. 120 × 80 × 100 cm (4 palettes)',
        additionalDetails:
          'Incoterms, date de mise à disposition souhaitée, manutention spéciale ou besoins de stockage...',
      },
      servicePlaceholder: 'Sélectionnez un type de service...',
      serviceOptions: {
        air: 'Fret Aérien',
        ocean: 'Fret Maritime',
        road: 'Transport Routier',
        container: 'Services Conteneurs',
        warehousing: 'Entreposage',
        other: 'Autres Services Logistiques',
      },
      submitButton: 'Envoyer la Demande de Devis',
      submittingButton: 'Préparation & Envoi...',
      validation: {
        required: 'Ce champ est obligatoire.',
        invalidEmail: 'Veuillez saisir une adresse e-mail valide.',
        invalidPhone: 'Veuillez saisir un numéro de téléphone valide.',
        fixErrors: 'Veuillez vérifier les champs en surbrillance avant de continuer.',
        requiredNote: '* Champs obligatoires (Nom Complet, E-mail et Type de Service)',
        cooldownError:
          'Plusieurs demandes ont été envoyées en peu de temps. Veuillez réessayer dans quelques instants ou nous écrire via WhatsApp.',
        hourlyLimitError:
          'Plusieurs demandes ont été envoyées en peu de temps. Veuillez réessayer plus tard ou nous écrire via WhatsApp.',
        duplicateError:
          'Une demande identique vient déjà d’être transmise. Veuillez modifier vos informations ou utiliser WhatsApp.',
        botError:
          'La vérification a échoué. Veuillez remplir le formulaire manuellement et réessayer.',
        recaptchaRequired: 'Veuillez compléter la vérification de sécurité.',
        recaptchaFailed: 'La vérification de sécurité a échoué. Veuillez réessayer.',
        securityBadge: 'Protection active contre le spam et les envois répétés',
        waitSecondsButton: 'Patientez {seconds} s',
      },
      responses: {
        directTitle: 'Votre Demande de Devis Est Prête',
        directMessage:
          'Vos informations d’expédition ont été validées. Choisissez WhatsApp ou E-mail ci-dessous pour transmettre directement votre demande à notre équipe.',
        directSummaryLabel: 'Récapitulatif de l’Expédition',
        sendWhatsAppButton: 'Envoyer via WhatsApp',
        sendEmailButton: 'Envoyer par E-mail',
        resetButton: 'Nouvelle Demande',
        liveSuccessTitle: 'Demande de Devis Acceptée',
        liveSuccessMessage:
          'Votre demande de devis a bien été reçue par l’équipe opérationnelle OVAL GLOBAL.',
        liveErrorTitle: 'Échec de l’Envoi',
        liveErrorMessage:
          'Votre demande n’a pas pu être envoyée pour le moment. Veuillez vérifier votre connexion et réessayer.',
      },
      containerCaption: 'UNITÉ CONTENEUR 3D STUDIO',
      containerSpec: 'ISO 40FT HIGH CUBE · SURVOLEZ POUR INSPECTER',
      containerSwatches: {
        groupLabel: 'Finition du conteneur',
        royal: 'Bleu Royal',
        navy: 'Bleu Marine',
        white: 'Blanc Pur',
      },
    },
    footer: {
      intro:
        'OVAL GLOBAL propose au départ de la Turquie des solutions structurées de fret aérien, maritime, routier, conteneurs et entreposage pour le commerce mondial sur tous les continents.',
      navigationTitle: 'Navigation',
      servicesTitle: 'Services',
      contactTitle: 'Contact & Siège Social',
      followTitle: 'Réseaux',
      addressLabel: 'Siège Social',
      addressValue: 'Aksaray, İnkılap Cd. No: 24/1, 34096 Fatih/İstanbul',
      openInMaps: 'Ouvrir dans Google Maps',
      emailValue: 'info@ovalglobal.com.tr',
      whatsappDirectLabel: 'Support Direct WhatsApp Business',
      privacyPolicy: 'Politique de Confidentialité',
      termsConditions: 'Conditions Générales',
      copyright: '© {year} OVAL GLOBAL. Tous droits réservés.',
      legalModal: {
        privacyTitle: 'Politique de Confidentialité',
        privacyBody: [
          'OVAL GLOBAL LOJİSTİK protège la confidentialité des coordonnées et des informations d’expédition transmises via nos canaux numériques.',
          'Les données communiquées dans les demandes de devis servent exclusivement à étudier les itinéraires, préparer des offres commerciales et coordonner vos opérations logistiques.',
          'Pour toute question relative au traitement de vos données, vous pouvez contacter directement notre siège social à Istanbul.',
        ],
        termsTitle: 'Conditions Générales',
        termsBody: [
          'L’accès et l’utilisation du site OVAL GLOBAL LOJİSTİK sont soumis aux réglementations internationales du transport et au droit commercial turc.',
          'Les corridors, spécifications d’équipements et descriptions présentés sur ce site reflètent nos capacités en fret aérien, maritime, conteneurs et entreposage.',
          'Les délais de transit, tarifs de fret et conditions définitives sont confirmés exclusivement par accords commerciaux écrits.',
        ],
        close: 'Fermer',
      },
    },
    whatsapp: {
      buttonLabel: 'WhatsApp',
      title: 'WhatsApp Business',
      subtitle: 'Sélectionnez le service souhaité',
      closeAria: 'Fermer le menu WhatsApp',
      items: [
        {
          id: 'container',
          label: 'Transport de Conteneurs',
          prefill: 'Bonjour OVAL GLOBAL, je souhaite des informations sur le Transport de Conteneurs au départ de la Turquie.',
        },
        {
          id: 'air',
          label: 'Fret Aérien',
          prefill: 'Bonjour OVAL GLOBAL, je souhaite des informations sur le Fret Aérien au départ de la Turquie.',
        },
        {
          id: 'road',
          label: 'Transport Routier',
          prefill: 'Bonjour OVAL GLOBAL, je souhaite des informations sur le Transport Routier (FTL / LTL) au départ de la Turquie.',
        },
        {
          id: 'warehousing',
          label: 'Entreposage & Logistique Contractuelle',
          prefill: 'Bonjour OVAL GLOBAL, je souhaite des informations sur l’Entreposage et la Logistique Contractuelle.',
        },
        {
          id: 'general',
          label: 'Informations Générales & Support',
          prefill: 'Bonjour OVAL GLOBAL, je souhaite des informations générales et un accompagnement logistique.',
        },
      ],
    },
  },
};
