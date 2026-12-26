/* ==========================================================================
   Telarsazan — Trilingual Engine (English / Central Kurdish / Arabic)
   Supports instant in-place switching with RTL layout & localStorage persistence.
   ========================================================================== */
(function () {
  const STORAGE_KEY = "diwan_lang";
  const SUPPORTED = ["en", "ku", "ar"];

  const BRAND = {
    en: {
      studio: "Telarsazan",
      wordmark: "TELARSAZAN",
      fullUpper: "TELARSAZAN",
      architect: "Lanya Kareem",
      email: "hello@telarsazan.studio",
      pressEmail: "press@telarsazan.studio",
      careersEmail: "studio@telarsazan.studio",
      region: "Erbil & Dubai",
    },
    ku: {
      studio: "تەلارسازان",
      wordmark: "تەلارسازان",
      fullUpper: "تەلارسازان",
      architect: "لانیا کەریم",
      email: "hello@telarsazan.studio",
      pressEmail: "press@telarsazan.studio",
      careersEmail: "studio@telarsazan.studio",
      region: "هەولێر و دوبەی",
    },
    ar: {
      studio: "تيلارسازان",
      wordmark: "تيلارسازان",
      fullUpper: "تيلارسازان",
      architect: "لانيا كريم",
      email: "hello@telarsazan.studio",
      pressEmail: "press@telarsazan.studio",
      careersEmail: "studio@telarsazan.studio",
      region: "أربيل ودبي",
    },
  };

  const CHROME = {
    en: {
      navAbout: "About",
      navHome: "Home",
      navBackSelected: "Selected Commissions",
      navMenuOpen: "Open navigation menu",
      navMenuClose: "Close navigation menu",
      navItems: [
        "Home",
        "Work & Commissions",
        "Material Library",
        "Practice & Process",
        "About",
        "Inquiries",
      ],
      navCta: "Book Consultation",
      footerCols: ["Commissions", "Studio", "Connect"],
      footerLinks: {
        selected: "Selected",
        selectedWork: "Selected Work",
        caseStudies: "Case Studies",
        materiality: "Materiality",
        spatialProcess: "Spatial Process",
        aboutArchitect: "About Lanya",
        practice: "Practice",
        materialLibrary: "Material Library",
        editorialHome: "Editorial Home",
        inquiries: "Inquiries",
        backToTop: "Back to Top",
        copyEmail: "Copy Email",
      },
      newsletterHeading: "Monograph Dispatches",
      newsletterPlaceholder: "Your email address",
      newsletterInvalid: "Please enter a valid email address.",
      newsletterSuccess: "Subscribed {email} to seasonal monograph dispatches.",
      copiedEmail: "Copied {email} to clipboard.",
      copiedSocial: "{social}: {handle}",
      inquireHint: "Enter your email above to receive commission availability and studio notes.",
    },
    ku: {
      navAbout: "دەربارە",
      navHome: "سەرەکی",
      navBackSelected: "پڕۆژە هەڵبژێردراوەکان",
      navMenuOpen: "کردنەوەی لیستی مێنو",
      navMenuClose: "داخستنی لیستی مێنو",
      navItems: [
        "سەرەکی",
        "کار و پڕۆژەکان",
        "کتێبخانەی کەرەستە",
        "پراکتیک و شێواز",
        "دەربارە",
        "پەیوەندی",
      ],
      navCta: "حجزکردنی ڕاوێژکاری",
      footerCols: ["پڕۆژەکان", "ستۆدیۆ", "پەیوەندی"],
      footerLinks: {
        selected: "هەڵبژێردراو",
        selectedWork: "کارە هەڵبژێردراوەکان",
        caseStudies: "توێژینەوەی پڕۆژەکان",
        materiality: "کەرەستەناسی",
        spatialProcess: "پرۆسەی فەزا",
        aboutArchitect: "دەربارەی لانیا",
        practice: "شێوازی کار",
        materialLibrary: "کتێبخانەی کەرەستە",
        editorialHome: "لاپەڕەی سەرەکی",
        inquiries: "داواکاری و پەیوەندی",
        backToTop: "گەڕانەوە بۆ سەرەوە",
        copyEmail: "کۆپیکردنی ئیمەیڵ",
      },
      newsletterHeading: "هەواڵنامەی ستۆدیۆ",
      newsletterPlaceholder: "ناونیشانی ئیمەیڵەکەت",
      newsletterInvalid: "تکایە ئیمەیڵێکی دروست بنووسە.",
      newsletterSuccess: "ئیمەیڵی {email} بە سەرکەوتوویی تۆمارکرا.",
      copiedEmail: "ئیمەیڵی {email} کۆپی کرا.",
      copiedSocial: "{social}: {handle}",
      inquireHint: "ئیمەیڵەکەت لە سەرەوە بنووسە بۆ وەرگرتنی کاتی بەردەست و هەواڵی ستۆدیۆ.",
    },
    ar: {
      navAbout: "عنّا",
      navHome: "الرئيسية",
      navBackSelected: "المشاريع المختارة",
      navMenuOpen: "فتح القائمة",
      navMenuClose: "إغلاق القائمة",
      navItems: [
        "الرئيسية",
        "الأعمال والمشاريع",
        "مكتبة المواد",
        "الممارسة والمنهج",
        "عن الاستوديو",
        "الاستفسارات",
      ],
      navCta: "احجز استشارة",
      footerCols: ["المشاريع", "الاستوديو", "التواصل"],
      footerLinks: {
        selected: "المختارات",
        selectedWork: "الأعمال المختارة",
        caseStudies: "دراسات المشاريع",
        materiality: "المواد والخامات",
        spatialProcess: "منهجية التصميم",
        aboutArchitect: "عن لانيا",
        practice: "الممارسة",
        materialLibrary: "مكتبة المواد",
        editorialHome: "الصفحة الرئيسية",
        inquiries: "الاستفسارات",
        backToTop: "العودة للأعلى",
        copyEmail: "نسخ البريد",
      },
      newsletterHeading: "نشرات الاستوديو الفصلية",
      newsletterPlaceholder: "عنوان بريدك الإلكتروني",
      newsletterInvalid: "يرجى إدخال بريد إلكتروني صحيح.",
      newsletterSuccess: "تم اشتراك {email} في نشرات الاستوديو بنجاح.",
      copiedEmail: "تم نسخ {email} إلى الحافظة.",
      copiedSocial: "{social}: {handle}",
      inquireHint: "أدخل بريدك أعلاه لتلقي مواعيد المشاريع ونشرات الاستوديو.",
    },
  };

  const TITLES = {
    index: {
      en: "Telarsazan — Lanya Kareem Interior Architecture & Spatial Design",
      ku: "تەلارسازان — لانیا کەریم | تەلارسازی و دیزاینی ناوەوە",
      ar: "تيلارسازان — لانيا كريم | العمارة الداخلية والتصميم المكاني",
    },
    work: {
      en: "Work & Commissions — Telarsazan Interior Architecture",
      ku: "کار و پڕۆژەکان — تەلارسازان",
      ar: "الأعمال والمشاريع — تيلارسازان",
    },
    materials: {
      en: "Material Library — Telarsazan Interior Architecture",
      ku: "کتێبخانەی کەرەستە — تەلارسازان",
      ar: "مكتبة المواد — تيلارسازان",
    },
    practice: {
      en: "Practice & Spatial Process — Telarsazan Interior Architecture",
      ku: "پراکتیک و شێوازی کارکردن — تەلارسازان",
      ar: "الممارسة والمنهجية المكانية — تيلارسازان",
    },
    about: {
      en: "About — Lanya Kareem | Telarsazan Interior Architecture",
      ku: "دەربارە — لانیا کەریم | تەلارسازان",
      ar: "عن الاستوديو — لانيا كريم | تيلارسازان",
    },
    inquiries: {
      en: "Inquiries — Telarsazan Interior Architecture",
      ku: "پەیوەندی و داواکاری — تەلارسازان",
      ar: "الاستفسارات — تيلارسازان",
    },
    "case-study": {
      en: "Architectural Case Study Monograph | Telarsazan",
      ku: "مۆنۆگراف و توێژینەوەی پڕۆژە | تەلارسازان",
      ar: "دراسة مشروع معماري | تيلارسازان",
    },
    engineering: {
      en: "Engineering Tools & Cost Estimator | Telarsazan",
      ku: "ئامرازەکانی ئەندازیاری و خەمڵاندن | تەلارسازان",
      ar: "أدوات الهندسة وتقدير التكلفة | تيلارسازان",
    },
    dashboard: {
      en: "Client Studio Dashboard | Telarsazan",
      ku: "داشبۆردی کڕیار و ستۆدیۆ | تەلارسازان",
      ar: "لوحة تحكم الاستوديو | تيلارسازان",
    },
  };

  const INDEX_DATA = {
    en: {
      heroKicker: "Telarsazan · Architecture & Building Engineering",
      heroHeadline:
        'I’m Lanya Kareem, an Interior Architect based between Erbil and Dubai, shaping residences, hospitality rooms, and cultural spaces. I compose rooms with raw stone, timber, and daylight so architecture ages with quiet permanence.',
      heroCtaPrimary: "Explore Projects",
      heroCtaSecondary: "Engineering Tools",
      heroViewPhoto: "Perspective",
      heroViewPlan: "Section Drawing",
      heroPlateCaption: "Cantilevered Concrete & Limestone Pavilion · Twilight Study",
      heroPlanCaption: "Orthographic Cross-Section · Column Grid & Slab Axes (1:100)",
      heroStripTitle: "Architectural Section & Engineering Scope",
      heroStripAction: "Open Calculators",
      heroPillars: [
        { num: "01", title: "Architectural & Spatial Design", body: "Concept massing, site orientation, daylight studies, and interior stonework." },
        { num: "02", title: "Structural & Blueprint Docs", body: "Section cuts, elevation sheets, slab grid coordination, and shop drawings." },
        { num: "03", title: "Cost & Climate Engineering", body: "Interactive GFA ratio, solar overhang, concrete volume, and budget estimators." },
      ],
      valuesEyebrow: "MY VALUES",
      values: [
        {
          lead: "Light Before Ornament.",
          body: "Before drawing a single wall, I trace how sun and shadow move across a site—letting daylight dictate window reveals, thresholds, and quiet seating.",
        },
        {
          lead: "Honest Materiality.",
          body: "Honed travertine, hand-troweled lime plaster, smoked oak, and unlacquered brass age gracefully—earning warmth and patina instead of hiding wear.",
        },
        {
          lead: "Bespoke Joinery & Scale.",
          body: "Every cabinet reveal, stone plinth, and timber beam is custom-drawn in 1:1 detail so built architecture and loose furniture speak one language.",
        },
        {
          lead: "Close Site Stewardship.",
          body: "Great rooms survive construction intact. I partner daily with architects, stonemasons, and cabinetmakers from demolition through final art placement.",
        },
      ],
      galleryHeadline: "Spatial storyteller.<br>Steward of quiet rooms.",
      newsStrip: [
        "Architectural Drafting: Floor Plans, Section Cuts & Structural Envelope Detailing",
        "Millwork & Shadow Gaps: Detailing Fluted White Oak Joinery to Quarter-Millimeter Tolerance",
        "Historic Vault Restoration: Tuning 2200K Sconce Lighting Across Lime-Washed Masonry",
      ],
      cellsTitle: "How a raw shell becomes<br class=\"d\">a lived-in architecture",
      timeline: [
        {
          label: "Phase 01",
          heading: "Site Survey & Bones",
          body: "Every commission opens with laser measurements, structural stripping, and sun-path observation—isolating the quietest load-bearing bones before proposing new walls.",
        },
        {
          label: "Phase 02",
          heading: "Spatial Flow & Thresholds",
          body: "We choreograph sightlines from entry veranda to garden court so circulation reads instinctively—framing quiet exterior vistas while tucking service rooms out of view.",
        },
        {
          label: "Phase 03",
          heading: "Daylight & Colonnade Study",
          body: "Testing deep masonry window reveals, arched colonnades, and low-glare evening lighting ensures rooms hold composure equally at noon and midnight.",
        },
        {
          label: "Phase 04",
          heading: "Stone & Plaster Palette",
          body: "Quarry blocks of Roman travertine, limestone, raw linen, and hand-tinted mineral washes are assembled under real site light before a single slab is ordered.",
        },
        {
          label: "Phase 05",
          heading: "Custom Millwork & Craft",
          body: "Kitchen monoliths, recessed library niches, and bronze cabinet pulls are shop-drawn down to 2mm shadow gaps alongside master cabinetmakers and masons.",
        },
        {
          label: "Phase 06",
          heading: "Architecture & Handover",
          body: "The final layer brings heirloom furniture, woven textiles, and custom hardware into dialogue with exposed beams and stonework—ready to live in from day one.",
        },
      ],
      bento: [
        {
          eyebrow: "Modern Farmhouse Architecture",
          headline: "Scissor Trusses & Soapstone:<br class=\"d\">Rebuilding a Classic Valley<br class=\"d\">Farmhouse in Ojai",
        },
        {
          eyebrow: "Japanese Timber Architecture",
          headline: "Hinoki Engawa Verandas &<br class=\"d\">Moss Courtyard Flow in a<br class=\"d\">Restored Kyoto Machiya",
        },
        {
          eyebrow: "Vintage Home Restoration",
          headline: "Leaded Glass & Oak Parquet:<br class=\"d\">Preserving a 1926 Heritage<br class=\"d\">Library in Pasadena",
        },
        {
          eyebrow: "Mid-Century Modern",
          headline: "Cantilevered Redwood Beams:<br class=\"d\">Opening a 1964 Hillside Home<br class=\"d\">to Canyon Twilight",
        },
        {
          eyebrow: "Cliffside Concrete Architecture",
          headline: "Board-Formed Concrete & Fog:<br class=\"d\">Anchoring a Bluff House<br class=\"d\">Above the Big Sur Coast",
        },
      ],
      cultureStatement: "Quiet rooms endure. Every stone, joint, and shadow is composed to age with grace.",
      selectedLabel: "SELECTED WORK",
      selectedStatement:
        'Each commission begins with the bones of the site—pairing<br class="d">local stone, custom timber joinery, and quiet lighting to<br class="d">shape spaces with enduring calm.',
      previewPill: "View Study",
      portfolio: [
        { name: "Casa Miramar", tag: "Mediterranean Villa · Montecito", typology: "MEDITERRANEAN VILLA", location: "MONTECITO", year: "2025", note: "", sub: "Arched limestone villa pavilion anchored by a sunken hearth, white oak ceiling beams, and terracotta courtyard loggias." },
        { name: "Kissa Mori", tag: "Japanese Architecture · Kyoto", typology: "JAPANESE TIMBER", location: "KYOTO", year: "2025", note: "", sub: "Charred yakisugi cedar listening sanctuary with hinoki engawa veranda and shoji screens framing a Kyoto moss courtyard." },
        { name: "Ojai Farmhouse", tag: "Modern Farmhouse · Ojai Valley", typology: "MODERN FARMHOUSE", location: "OJAI VALLEY", year: "2025", note: "Featured “Architectural<br>Digest ’25”", sub: "Gabled board-and-batten modern farmhouse compound with salvaged Douglas fir trusses, soapstone island, and meadow doors." },
        { name: "Ventura Ridge", tag: "Mid-Century Post & Beam · LA", typology: "MID-CENTURY MODERN", location: "SILVER LAKE", year: "2024", note: "", sub: "Restored 1964 cantilevered post-and-beam hillside house with redwood soffits, breeze-block court, and walnut cabinetry." },
        { name: "Bixby Bluff", tag: "Cliffside Concrete · Big Sur", typology: "COASTAL CONCRETE", location: "BIG SUR", year: "2024", note: "", sub: "Board-formed concrete cliff residence anchored by a sand tadelakt bathhouse, carved basalt tub, and ocean horizon glass." },
        { name: "Vespera Salon", tag: "Historic Vaulted Palazzo · Milan", typology: "HERITAGE MASONRY", location: "MILAN", year: "2024", note: "", sub: "Nineteenth-century vaulted lime-wash dining salon with Rosso Levanto marble tables and hammered brass wall sconces." },
        { name: "Hancock Manor", tag: "1926 Vintage Home · Pasadena", typology: "VINTAGE RESTORATION", location: "PASADENA", year: "2023", note: "", sub: "Full architectural restoration of a 1926 ivy-clad brick and leaded-glass residence with walnut library and oak parquet." },
      ],
    },
    ku: {
      heroKicker: "تەلارسازان · تەلارسازی و ئەندازیاری بیناسازی",
      heroHeadline:
        "من لانیا کەریمم، تەلارسازی ناوەوە لە نێوان هەولێر و دوبەی. خانوو و هۆتێل و فەزای کولتووری بە بەردی سروشتی و دار و ڕووناکیی ڕۆژ دیزاین دەکەم بۆ ئەوەی تەلارسازی بە ئارامییەکی بەردەوامەوە بمێنێتەوە.",
      heroCtaPrimary: "بینینی پڕۆژەکان",
      heroCtaSecondary: "ئامرازەکانی ئەندازیاری",
      heroViewPhoto: "دیمەنی ٣ ڕەهەندی",
      heroViewPlan: "بڕگە و نەخشە",
      heroPlateCaption: "ڤێلای کۆنکریت و بەردی کلسی · لێکۆڵینەوەی ڕووناکی و سێبەر",
      heroPlanCaption: "بڕگەی ئەندازیاری و ستوونەکان · پێوەری ١:١٠٠",
      heroStripTitle: "بڕگەی تەلارسازی و بوارەکانی ئەندازیاری",
      heroStripAction: "کردنەوەی حیسابات",
      heroPillars: [
        { num: "01", title: "دیزاینی تەلارسازی و فەزا", body: "دیراسەی بارستە و ئاراستەی زەوی، ڕووناکیی سروشتی و هەڵبژاردنی بەرد و دار." },
        { num: "02", title: "نەخشە و وردەکاریی بیناسازی", body: "بڕگە و ڕووتەختەکان، تۆڕی ستوونەکان و نەخشەی جێبەجێکردن بۆ شوێنی کار." },
        { num: "03", title: "ئامرازی تێچوو و کەشوهەوا", body: "ژمێریاری تێچوو، ڕێژەی بنیاتنان، گۆشەی خۆر و بڕی کۆنکریت و شیش." },
      ],
      valuesEyebrow: "بەهاکانم",
      values: [
        {
          lead: "ڕووناکی پێش ڕازاندنەوە.",
          body: "پێش کێشانی هەر دیوارێک، ڕێڕەوی خۆر و سێبەر لە شوێنەکەدا دەخوێنینەوە؛ با ڕووناکیی سروشتی شوێنی پەنجەرە و گۆشە ئارامەکان دیاری بکات.",
        },
        {
          lead: "کەرەستەی ڕاستەقینە.",
          body: "بەردی تراڤەرتینی سروشتی، گێچ و لیمی دەستکاریکراو، داری بەڕووی دووکەڵدار و مسێکی سروشتی لەگەڵ کاتدا جوانتر و گەرمتر دەبن.",
        },
        {
          lead: "دارتاشی و پێوەری تایبەت.",
          body: "هەموو درز و جومگە و ستوونێکی بەرد و دار بە وردیی یەک بە یەک دەکێشرێت بۆ ئەوەی بیناکە و کەلوپەلەکان یەک زمان بڵێن.",
        },
        {
          lead: "چاودێریی نزیکی پڕۆژە.",
          body: "ژووری ناوازە لە کاتی جێبەجێکردندا دەپارێزرێت؛ لە سەرەتای کارەوە تا دانانی دوایین پارچەی هونەری لەگەڵ وەستاکان لە شوێنی کاردام.",
        },
      ],
      galleryHeadline: "چیرۆکبێژی فەزا.<br>پارێزەری ژوورە ئارامەکان.",
      newsStrip: [
        "نەخشەسازیی تەلارسازی: پلانی نهۆمەکان، بڕگەکان و وردەکاریی ستوونەکان",
        "دارتاشی و بۆشاییی سێبەر: جێبەجێکردنی داری بەڕووی خەتدار بە وردیی میلیمەتر",
        "نۆژەنکردنەوەی قوبە مێژووییەکان: ڕێکخستنی ڕووناکیی گەرمی 2200K لەسەر دیواری بەردین",
      ],
      cellsTitle: "چۆن پێکهاتەیەکی خام دەبێتە<br>تەلارسازییەکی زیندوو",
      timeline: [
        {
          label: "قۆناغی ٠١",
          heading: "پشکنینی شوێن و ستراکچەر",
          body: "هەر پڕۆژەیەک بە پێوانەی لێزەری و خوێندنەوەی ڕێڕەوی خۆر دەست پێ دەکات، پێش ئەوەی هیچ دیوارێکی نوێ پێشنیار بکەین.",
        },
        {
          label: "قۆناغی ٠٢",
          heading: "جووڵەی فەزا و دەروازەکان",
          body: "دیمەنەکان لە هۆڵی چوونەژوورەوە تا حەوشەی باخچە بە شێوەیەک ڕێک دەخەین کە جووڵە بە شێوەیەکی سروشتی و ئاسان هەستی پێ بکرێت.",
        },
        {
          label: "قۆناغی ٠٣",
          heading: "لێکۆڵینەوەی ڕووناکی و هەیوان",
          body: "تاقیکردنەوەی پەنجەرە قووڵەکان و هەیوانە کەوانەییەکان و ڕووناکیی نەرم، دڵنیاییمان پێ دەدات ژوورەکان لە نیوەڕۆ و شەودا هاوسەنگ بن.",
        },
        {
          label: "قۆناغی ٠٤",
          heading: "کەرەستەی بەرد و گێچ",
          body: "بلۆکەکانی تراڤەرتین، بەردی کلسی، کەتان و بۆیەی کانزایی لەژێر ڕووناکیی ڕاستەقینەی شوێنەکەدا هەڵدەبژێردرێن.",
        },
        {
          label: "قۆناغی ٠٥",
          heading: "دارتاشی و هونەری دەستی",
          body: "مێزی چێشتخانەی بەردین، ڕەفەی کتێبخانە و دەسکە برۆنزییەکان لەگەڵ دارتاشە شارەزاکان بە وردیی ٢ ملم دیزاین دەکرێن.",
        },
        {
          label: "قۆناغی ٠٦",
          heading: "تەواوکردن و ڕادەستکردن",
          body: "چینی کۆتایی بریتییە لە کەلوپەلی دەستبژێر، قوماشی سروشتی و ڕووناکیی تایبەت تا شوێنەکە لە یەکەم ڕۆژەوە بۆ ژیان ئامادە بێت.",
        },
      ],
      bento: [
        { eyebrow: "تەلارسازیی مۆدێرن", headline: "تەقەڵی داری سنەوبەر و بەردی سابوون:<br>نۆژەنکردنەوەی خانوویەکی دۆڵ لە ئۆجای" },
        { eyebrow: "تەلارسازیی داری ژاپۆنی", headline: "هەیوانی داری هینۆکی و حەوشەی سەوز<br>لە خانووە نۆژەنکراوەکەی کیۆتۆ" },
        { eyebrow: "نۆژەنکردنەوەی کەلەپووری", headline: "شووشەی مێژوویی و پارێکێتی بەڕوو:<br>پاراستنی کتێبخانەیەکی ١٩٢٦ لە پاسادینا" },
        { eyebrow: "مۆدێرنی ناوەڕاستی سەدە", headline: "کاریتەی داری سووری دەرپەڕیو:<br>کردنەوەی خانووێکی گرد بە ڕووی دۆڵەکەدا" },
        { eyebrow: "کۆنکریتی کەنار دەریا", headline: "کۆنکریتی قالبکراو و تەم:<br>خانوویەکی بەرز لەسەر کەناری بیگ سوور" },
      ],
      cultureStatement: "ژوورە ئارامەکان دەمێننەوە. هەموو بەرد و جومگە و سێبەرێک بۆ پیربوون بە شکۆوە دروست کراون.",
      selectedLabel: "کارە هەڵبژێردراوەکان",
      selectedStatement:
        "هەر پڕۆژەیەک لە ئێسک و پێکهاتەی شوێنەکەوە دەست پێ دەکات؛ تێکەڵکردنی بەردی ناوخۆیی و دارتاشیی تایبەت و ڕووناکیی نەرم بۆ دروستکردنی ئارامییەکی بەردەوام.",
      previewPill: "بینینی توێژینەوە",
      portfolio: [
        { name: "کاسا میرامار", tag: "ڤێلای مەدیتەرانی · مۆنتێسیتۆ", typology: "ڤێلای مەدیتەرانی", location: "مۆنتێسیتۆ", year: "2025", note: "", sub: "ڤێلایەکی بەردی کەوانەیی بە ئاگردانێکی نزم، کاریتەی داری بەڕووی سپی و هەیوانی تێراکۆتا." },
        { name: "کیسا مۆری", tag: "تەلارسازیی ژاپۆنی · کیۆتۆ", typology: "داری ژاپۆنی", location: "کیۆتۆ", year: "2025", note: "", sub: "پەناگەیەکی داری یاکیسوگیی سووتاو بە هەیوانی هینۆکی و شۆجی بە ڕووی حەوشەیەکی سەوزی کیۆتۆ." },
        { name: "خانووی ئۆجای", tag: "فێرمی مۆدێرن · دۆڵی ئۆجای", typology: "خانووی دۆڵ", location: "ئۆجای", year: "2025", note: "لە «Architectural<br>Digest ’25»", sub: "خانوویەکی هاوچەرخ بە تەقەڵی داری کۆن، دوورگەی بەردی سابوون و دەرگای کراوە بۆ سروشت." },
        { name: "ڤێنتۆرا ڕیج", tag: "مۆدێرنی ١٩٦٤ · لۆس ئەنجلس", typology: "مۆدێرنی ناوەڕاستی سەدە", location: "سیلڤەر لێک", year: "2024", note: "", sub: "نۆژەنکردنەوەی خانوویەکی گردی ساڵی ١٩٦٤ بە بنمیچی داری سوور و کابینەی گوێز." },
        { name: "بیکسبی بلەف", tag: "کۆنکریتی کەناری · بیگ سوور", typology: "کۆنکریتی کەنار", location: "بیگ سوور", year: "2024", note: "", sub: "ماڵێکی کۆنکریتی لەسەر هەڵدێر بە حەمامی تادێلاکت، بانیۆی بازالت و شووشەی پانۆرامی." },
        { name: "ڤێسپێرا سالۆن", tag: "هۆڵی مێژوویی · میلان", typology: "بینای کەلەپووری", location: "میلان", year: "2024", note: "", sub: "هۆڵی نانخواردنی قوبەدار بە مێزی مەڕمەڕی سوور و چرا برۆنزییە دەستکردەکان." },
        { name: "هانکۆک مانۆر", tag: "خانووی ١٩٢٦ · پاسادینا", typology: "نۆژەنکردنەوەی مێژوویی", location: "پاسادینا", year: "2023", note: "", sub: "نۆژەنکردنەوەی تەواوی خانووێکی ساڵی ١٩٢٦ بە کتێبخانەی گوێز و پارێکێتی بەڕوو." },
      ],
    },
    ar: {
      heroKicker: "تيلارسازان · العمارة والهندسة الإنشائية",
      heroHeadline:
        "أنا لانيا كريم، معمارية داخلية أعمل بين أربيل ودبي، أصمم المساكن ومساحات الضيافة والفراغات الثقافية. أؤلف الغرف من الحجر الخام والخشب وضوء النهار لتشيخ العمارة بثباتٍ هادئ.",
      heroCtaPrimary: "استعراض المشاريع",
      heroCtaSecondary: "الأدوات الهندسية",
      heroViewPhoto: "منظور معماري",
      heroViewPlan: "مقطع هندسي",
      heroPlateCaption: "جناح خرساني وحجري كابولي · دراسة الإضاءة والظل",
      heroPlanCaption: "مقطع إنشائي معماري · محاور الأعمدة والبلاطات (1:100)",
      heroStripTitle: "المقطع المعماري ونطاق العمل الهندسي",
      heroStripAction: "فتح الحاسبات",
      heroPillars: [
        { num: "01", title: "التصميم المعماري والفراغي", body: "دراسة الكتل وتوجيه الموقع والإضاءة الطبيعية وتنسيق الحجر والخشب." },
        { num: "02", title: "المخططات والرسومات التنفيذية", body: "المقاطع والواجهات وشبكات الأعمدة ومخططات التنفيذ الدقيقة." },
        { num: "03", title: "حسابات التكلفة والمناخ", body: "أدوات تفاعلية لنسبة البناء وزاوية الشمس وكميات الخرسانة والتكلفة." },
      ],
      valuesEyebrow: "قيمي",
      values: [
        {
          lead: "الضوء قبل الزخرفة.",
          body: "قبل رسم أي جدار، أتتبع مسار الشمس والظلال عبر الموقع، لأجعل ضوء النهار هو من يقرر عمق النوافذ ومواضع الجلوس الهادئ.",
        },
        {
          lead: "المواد الصادقة.",
          body: "الترافرتين المصقول، والجص الجيري المشغول باليد، والبلوط المدخّن، والنحاس غير المطلي تكتسب دفئاً وجمالاً مع مرور الزمن.",
        },
        {
          lead: "النجارة والمقياس الخاص.",
          body: "كل فاصل خزانة وقاعدة حجرية وجائز خشبي يُرسم بتفصيل 1:1 لتتحدث العمارة والأثاث لغة واحدة متجانسة.",
        },
        {
          lead: "متابعة ميدانية دقيقة.",
          body: "المساحات العظيمة تحيا كاملة عبر التنفيذ. أرافق المهندسين والحجّارين والنجّارين يومياً من الهدم وحتى وضع القطعة الفنية الأخيرة.",
        },
      ],
      galleryHeadline: "راوية للمكان.<br>حارسة للغرف الهادئة.",
      newsStrip: [
        "الرسم المعماري: المخططات الأفقية، المقاطع وتفاصيل الغلاف الإنشائي",
        "النجارة وفواصل الظل: تنفيذ خشب البلوط المخدّد بدقة ربع مليمتر",
        "ترميم الأقبية التاريخية: ضبط إضاءة دافئة بدرجة 2200K عبر الجدران الجيرية",
      ],
      cellsTitle: "كيف يتحول الهيكل الخام إلى<br>عمارة نابضة بالحياة",
      timeline: [
        {
          label: "المرحلة ٠١",
          heading: "مسح الموقع والهيكل",
          body: "يبدأ كل مشروع بالمسح بالليزر ومراقبة مسار الشمس وعزل أنقى العناصر الإنشائية قبل اقتراح أي جدار جديد.",
        },
        {
          label: "المرحلة ٠٢",
          heading: "تدفق المكان والعتبات",
          body: "ننسّق المحاور البصرية من شرفة الدخول إلى الفناء المزروع لتبدو الحركة بديهية مع إخفاء مساحات الخدمة بأناقة.",
        },
        {
          label: "المرحلة ٠٣",
          heading: "دراسة الضوء والأروقة",
          body: "اختبار تجاويف النوافذ العميقة والأروقة المقوّسة والإضاءة المسائية الهادئة يضمن اتزان الغرف نهاراً وليلاً.",
        },
        {
          label: "المرحلة ٠٤",
          heading: "لوحة الحجر والجص",
          body: "تُجمع عينات الترافرتين والحجر الجيري والكتان الخام والدهانات المعدنية تحت ضوء الموقع الحقيقي قبل اعتمادها.",
        },
        {
          label: "المرحلة ٠٥",
          heading: "النجارة والحرفية الخاصة",
          body: "جزر المطابخ الحجرية ومنافذ المكتبات ومقابض البرونز تُرسم تنفيذياً بفواصل ظل لا تتجاوز مليمترين.",
        },
        {
          label: "المرحلة ٠٦",
          heading: "التسليم والعمارة الحية",
          body: "تأتي الطبقة الأخيرة لجمع الأثاث والمنسوجات الطبيعية مع الخشب المكشوف والحجر ليكون المكان جاهزاً للعيش من اليوم الأول.",
        },
      ],
      bento: [
        { eyebrow: "عمارة ريفية حديثة", headline: "جمالونات الخشب وحجر الصابون:<br>إعادة بناء منزل وادي أوجاي" },
        { eyebrow: "عمارة خشبية يابانية", headline: "أروقة خشب الهينوكي وفناء الطحلب<br>في منزل ماتشيا مرمّم في كيوتو" },
        { eyebrow: "ترميم المنازل العريقة", headline: "الزجاج المعشّق وباركيه البلوط:<br>حفظ مكتبة عام 1926 في باسادينا" },
        { eyebrow: "حداثة منتصف القرن", headline: "جوائز الخشب الأحمر الكابولية:<br>فتح منزل التل على غسق الوادي" },
        { eyebrow: "عمارة خرسانية ساحلية", headline: "الخرسانة المطبوعة والضباب:<br>مسكن راسخ فوق جرف بيغ سور" },
      ],
      cultureStatement: "الغرف الهادئة تدوم. كل حجر ووصلة وظلّ صُمّمت لتكبر برقيّ.",
      selectedLabel: "الأعمال المختارة",
      selectedStatement:
        "يبدأ كل مشروع من عظم المكان، جامعاً بين الحجر المحلي والنجارة المصممة خصيصاً والإضاءة الهادئة لصياغة مساحات تتسم بالسكينة الدائمة.",
      previewPill: "عرض الدراسة",
      portfolio: [
        { name: "كاسا ميرامار", tag: "فيلا متوسطية · مونتيسيتو", typology: "فيلا متوسطية", location: "مونتيسيتو", year: "2025", note: "", sub: "جناح فيلا من الحجر الجيري المقوّس يضم موقداً غائراً وعوارض بلوط أبيض وأروقة تيراكوتا." },
        { name: "كيسا موري", tag: "عمارة يابانية · كيوتو", typology: "خشب ياباني", location: "كيوتو", year: "2025", note: "", sub: "ملاذ من خشب الأرز المتفحم ياكيسوغي مع شرفة هينوكي وشاشات شوجي مطلة على فناء كيوتو." },
        { name: "منزل أوجاي", tag: "مزرعة حديثة · وادي أوجاي", typology: "منزل وادي حديث", location: "أوجاي", year: "2025", note: "في «Architectural<br>Digest ’25»", sub: "مجمع ريفي حديث بجمالونات خشبية مستصلحة وجزيرة مطبخ من حجر الصابون." },
        { name: "فينتورا ريدج", tag: "حداثة 1964 · لوس أنجلوس", typology: "حداثة منتصف القرن", location: "سيلفر ليك", year: "2024", note: "", sub: "ترميم منزل كابولي على التل بأسقف خشب أحمر وفناء كتل مهواة وخزائن جوز." },
        { name: "بيكسبي بلاف", tag: "خرسانة ساحلية · بيغ سور", typology: "خرسانة الجرف", location: "بيغ سور", year: "2024", note: "", sub: "مسكن خرساني مطبوع فوق الجرف يضم حمام تادلاكت رملي وحوض بازلت منحوت." },
        { name: "فيسبيرا صالون", tag: "قصر مقبّب تاريخي · ميلان", typology: "بناء تراثي", location: "ميلان", year: "2024", note: "", sub: "قاعة طعام مقببة من القرن التاسع عشر بطاولات رخام روسو ليفانتو وشمعدانات نحاس." },
        { name: "هانكوك مانور", tag: "منزل عريق 1926 · باسادينا", typology: "ترميم تاريخي", location: "باسادينا", year: "2023", note: "", sub: "ترميم معماري شامل لمنزل من الطوب والزجاج المعشّق مع مكتبة جوز وباركيه بلوط." },
      ],
    },
  };

  const ABOUT_DATA = {
    en: {
      leadEssay:
        'Growing up amid courtyard houses taught me to read space through daylight, thermal mass, and restraint—pairing raw limestone, smoked oak, and lime plaster into <span class="italic-emphasis">rooms that quiet the eye</span>. Over the past twelve years I’ve led residential, hospitality, and gallery commissions from structural shell to bespoke furniture.',
      kicker: "Erbil &amp; Dubai<br>Interior Architecture",
      readBio: "Read Bio",
      displayWord: "ABOUT",
      folioLeft: "Telarsazan Monograph",
      archiveFolio: "Telarsazan Archive",
      sections: ["Practice & Perspective", "Core Disciplines", "Lectures & Essays", "Commissions"],
      prose1:
        'I began my training in architectural drafting and sculptural cabinetmaking before founding Telarsazan in 2018. Working directly with timber, clay, and quarry stone early on shaped a conviction that still anchors every project: <strong>proportion should feel inevitable, circulation should read intuitively, and materials should improve with age.</strong>',
      prose2:
        "Whether carving a four-ton travertine island for a hillside residence, tuning acoustics inside a charred-cedar listening room, or opening vaulted limestone rooms to sunlit olive courtyards, I stay on site alongside masons and millworkers until the final piece is placed.",
      disciplines: [
        ["01 · Architecture", "Interior Architecture & Spatial Planning", "Re-zoning floor plans, sightline studies, structural threshold detailing, and full construction drawings."],
        ["02 · Materiality", "Stone, Plaster & Finish Schedules", "Quarry stone selection, hand-troweled tadelakt and lime-wash formulas, unlacquered hardware, and textiles."],
        ["03 · Millwork", "Bespoke Joinery & Furniture Design", "Custom kitchens, sculptural plinths, dining tables, and integrated cabinetry fabricated with master woodworkers."],
        ["04 · Curation", "Architectural Lighting & Art Styling", "Scene-by-scene illumination planning, vintage furniture sourcing, ceramic curation, and final installation."],
      ],
      lectures: [
        ["2025 · Lecture", "Daylight as Structural Material in Limestone Homes", "Keynote address examining sun angles, deep window reveals, and glare-free spatial calm."],
        ["2024 · Monograph", "Acoustic Warmth in Intimate Hospitality Rooms", "Field essay on charred timber baffling, reed glass, and low-glare evening illumination."],
        ["2023 · Symposium", "Slow Renovations: Working Hand-in-Hand with Stonemasons", "Conversation on quarry blocks, shadow-gap tolerances, and building for fifty-year patina."],
      ],
      commissionsProse:
        "Taking on four to six full-scope residential, boutique hospitality, and cultural commissions per year across Kurdistan, the Middle East, Japan, and Europe.",
      ctaPrimary: "View Selected Commissions",
      ctaSecondary: "Inquire",
      captions: [
        "1. Elevation & plan sketching",
        "2. Architecture stage lecture",
        "3. Studio dog on jute rug",
        "4. Rail site transit",
        "5. Olive garden courtyard",
        "6. Gallery opening evening",
        "7. Stone & plaster sample table",
        "8. Coastal bluff morning walk",
        "9. Evening salon dinner",
      ],
    },
    ku: {
      leadEssay:
        'فێربووم لە خانووە حەوشەدارەکانەوە فەزا لە ڕێگەی ڕووناکیی ڕۆژ و بارستەی گەرمی و سادەیییەوە بخوێنمەوە؛ تێکەڵکردنی بەردی کلسیی خام و داری بەڕووی دووکەڵدار و گێچی لیم بۆ <span class="italic-emphasis">ژوورگەلێک کە چاو ئارام دەکەنەوە</span>. لە دوانزدە ساڵی ڕابردوودا سەرپەرشتیی پڕۆژەکانی نیشتەجێبوون و میوانداری و گەلەریم کردووە.',
      kicker: "هەولێر و دوبەی<br>تەلارسازیی ناوەوە",
      readBio: "خوێندنەوەی ژیاننامە",
      displayWord: "دەربارە",
      folioLeft: "مۆنۆگرافی تەلارسازان",
      archiveFolio: "ئەرشیڤی تەلارسازان",
      sections: ["پراکتیک و دیدگا", "بوارە سەرەکییەکان", "وتار و سیمینارەکان", "پڕۆژەکان"],
      prose1:
        "مەشق و کارکردنم لە نەخشەسازیی تەلارسازی و دارتاشیدا دەست پێ کرد پێش دامەزراندنی تەلارسازان لە ساڵی ٢٠١٨. کارکردنی ڕاستەوخۆ لەگەڵ دار و قوڕ و بەرددا باوەڕێکی تێدا دروست کردم کە تا ئەمڕۆ بنەمای هەموو پڕۆژەیەکە: <strong>پێوەر دەبێت حەتمی بێت، جووڵە سروشتی بێت و کەرەستەکان لەگەڵ کاتدا جوانتر بن.</strong>",
      prose2:
        "چ لە تاشینی دوورگەیەکی تراڤەرتینی چوار تۆنیدا بێت، یان ڕێکخستنی دەنگ لە ژوورێکی داری سووتاو، یان کردنەوەی هۆڵی بەردین بۆ حەوشەی زەیتوون، تا دانانی دوایین پارچە لە پاڵ وەستاکان دەمێنمەوە.",
      disciplines: [
        ["٠١ · تەلارسازی", "تەلارسازیی ناوەوە و پلانی فەزا", "دووبارە ڕێکخستنەوەی پلانەکان، لێکۆڵینەوەی دیدگا و نەخشەی جێبەجێکردن."],
        ["٠٢ · کەرەستە", "بەرد و گێچ و خشتەی ڕووکارەکان", "هەڵبژاردنی بەردی کان، تادێلاکت و لیمی دەستی، دەسکی سروشتی و قوماش."],
        ["٠٣ · دارتاشی", "دارتاشیی تایبەت و دیزاینی مۆبیلیات", "چێشتخانەی تایبەت، مێزی نانخواردن و کابینەی ناو دیوار بە هاوکاریی وەستایانی دارتاش."],
        ["٠٤ · ڕێکخستن", "ڕووناکیی تەلارسازی و هونەر", "پلانی ڕووناکی بۆ هەموو کاتەکانی ڕۆژ و هەڵبژاردنی سیرامیک و کاری هونەری."],
      ],
      lectures: [
        ["٢٠٢٥ · وانە", "ڕووناکیی ڕۆژ وەک کەرەستەیەکی پێکهاتەیی", "وتارێکی سەرەکی دەربارەی گۆشەی خۆر و قووڵیی پەنجەرەکان و ئارامیی بینین."],
        ["٢٠٢٤ · مۆنۆگراف", "گەرمیی دەنگ لە ژوورەکانی میوانداریدا", "توێژینەوە لەسەر داری سووتاو و شووشەی شەپۆلدار و ڕووناکیی ئێواران."],
        ["٢٠٢٣ · سیمپۆزیۆم", "نۆژەنکردنەوەی هێمن: کارکردن لەگەڵ بەردتاشەکان", "گفتوگۆ لەسەر بلۆکی بەرد و وردیی درزەکان و تەمەنی پەنجا ساڵەی کەرەستە."],
      ],
      commissionsProse:
        "ساڵانە چوار بۆ شەش پڕۆژەی تەواوی نیشتەجێبوون و میوانداری و کولتووری لە کوردستان و ڕۆژهەڵاتی ناوەڕاست و ژاپۆن و ئەورووپا وەردەگرین.",
      ctaPrimary: "بینینی پڕۆژە هەڵبژێردراوەکان",
      ctaSecondary: "پەیوەندی",
      captions: [
        "١. کێشانی نەخشە و بەرزییەکان",
        "٢. وتاری کۆنفرانسی تەلارسازی",
        "٣. هاوڕێی ستۆدیۆ لەسەر فەرشی جوت",
        "٤. گەشتی شەمەندەفەر بۆ شوێنی کار",
        "٥. حەوشە و باخی زەیتوون",
        "٦. ئێوارەی کردنەوەی پێشانگا",
        "٧. مێزی نموونەی بەرد و گێچ",
        "٨. پیاسەی بەیانیانی کەنار دەریا",
        "٩. ئێوارەخوانی دوای تەواوبوون",
      ],
    },
    ar: {
      leadEssay:
        'علّمتني البيوت ذات الأفنية أن أقرأ المكان من خلال ضوء النهار والكتلة الحرارية والاتزان—بمزج الحجر الجيري الخام والبلوط المدخّن والجص الجيري في <span class="italic-emphasis">غرف تبعث السكينة في العين</span>. على مدار اثني عشر عاماً قُدت مشاريع سكنية وفندقية وثقافية من الهيكل الإنشائي حتى الأثاث المصمّم خصيصاً.',
      kicker: "أربيل ودبي<br>العمارة الداخلية",
      readBio: "اقرأ السيرة",
      displayWord: "عن الاستوديو",
      folioLeft: "مجلد تيلارسازان",
      archiveFolio: "أرشيف تيلارسازان",
      sections: ["الممارسة والرؤية", "التخصصات الأساسية", "المحاضرات والمقالات", "المشاريع"],
      prose1:
        "بدأت مسيرتي في الرسم المعماري وصناعة الخزائن الفنية قبل تأسيس تيلارسازان عام ٢٠١٨. العمل المباشر مع الخشب والطين وحجر المحاجر رسّخ لدي قناعة ما زالت تقود كل مشروع: <strong>يجب أن تبدو النسب حتمية، والحركة بديهية، والمواد أجمل مع مرور الزمن.</strong>",
      prose2:
        "سواء في نحت جزيرة ترافرتين بوزن أربعة أطنان أو ضبط الصوتيات في غرفة استماع من الأرز المتفحم أو فتح قاعات حجرية مقببة نحو أفنية الزيتون، أبقى في الموقع بجانب البنّائين والنجارين حتى اكتمال آخر تفصيلة.",
      disciplines: [
        ["٠١ · العمارة", "العمارة الداخلية والتخطيط المكاني", "إعادة توزيع المخططات ودراسة المحاور البصرية وتفاصيل العتبات والرسومات التنفيذية."],
        ["٠٢ · المواد", "جداول الحجر والجص والتشطيبات", "اختيار أحجار المحاجر وتقنيات التادلاكت والجص الجيري والأجهزة النحاسية والمنسوجات."],
        ["٠٣ · النجارة", "النجارة الخاصة وتصميم الأثاث", "مطابخ مصممة خصيصاً وقواعد منحوتة وطاولات طعام وخزائن مدمجة بأيدي أمهر النجارين."],
        ["٠٤ · التنسيق", "الإضاءة المعمارية وتنسيق الفن", "تخطيط الإضاءة لكل مشهد وانتقاء الأثاث العتيق والخزف والإشراف على التركيب النهائي."],
      ],
      lectures: [
        ["٢٠٢٥ · محاضرة", "ضوء النهار كمادة إنشائية في المنازل الحجرية", "كلمة رئيسية تستعرض زوايا الشمس وتجاويف النوافذ العميقة والهدوء البصري."],
        ["٢٠٢٤ · دراسة", "الدفء الصوتي في غرف الضيافة الحميمة", "مقال ميداني حول ألواح الخشب المتفحم والزجاج المضلع والإضاءة المسائية الهادئة."],
        ["٢٠٢٣ · ندوة", "الترميم المتأني: العمل جنباً إلى جنب مع الحجّارين", "حوار حول كتل المحاجر ودقة فواصل الظل والبناء لجمالية تدوم خمسين عاماً."],
      ],
      commissionsProse:
        "نقبل أربعة إلى ستة مشاريع سكنية وفندقية وثقافية متكاملة سنوياً في كردستان والشرق الأوسط واليابان وأوروبا.",
      ctaPrimary: "عرض المشاريع المختارة",
      ctaSecondary: "استفسر الآن",
      captions: [
        "١. رسم الواجهات والمخططات",
        "٢. محاضرة في مؤتمر العمارة",
        "٣. رفيق الاستوديو على السجادة",
        "٤. التنقل بالقطار للموقع",
        "٥. حديقة الزيتون والفناء",
        "٦. أمسية افتتاح المعرض",
        "٧. طاولة عينات الحجر والجص",
        "٨. جولة صباحية فوق الجرف",
        "٩. عشاء الصالون المسائي",
      ],
    },
  };

  const WORK_DATA = {
    en: {
      title: "Built Work &amp;<br>Monographs",
      intro: "Seven complete architectural monographs alongside our active studio ledger—spanning coastal villas, Japanese timber sanctuaries, heritage restorations, and vaulted hospitality salons.",
      categories: { All: "All", Residential: "Residential", Hospitality: "Hospitality", Heritage: "Heritage" },
      views: { grid: "Grid", editorial: "Editorial", index: "Index" },
      readMonograph: "Read Monograph",
      archiveTitle: "Works in Progress & Archive",
      archiveNote: "Private residences and hospitality spaces currently in architectural documentation, quarry procurement, or site stewardship.",
      nextLabel: "Explore the stone, lime plaster, and timber palette behind every room.",
      nextMat: "Material Library",
      nextInq: "Start a Commission",
    },
    ku: {
      title: "کارە جێبەجێکراوەکان و<br>مۆنۆگرافەکان",
      intro: "حەوت مۆنۆگرافی تەواوی تەلارسازی لە پاڵ کارە بەردەوامەکانی ستۆدیۆ؛ لە ڤێلای کەنار دەریاوە تا پەناگەی داری ژاپۆنی و نۆژەنکردنەوەی مێژوویی و هۆڵی میوانداری.",
      categories: { All: "هەموو", Residential: "نیشتەجێبوون", Hospitality: "میوانداری", Heritage: "کەلەپووری" },
      views: { grid: "تۆڕ", editorial: "گۆڤاری", index: "پێڕست" },
      readMonograph: "خوێندنەوەی مۆنۆگراف",
      archiveTitle: "کارەکانی قۆناغی جێبەجێکردن و ئەرشیڤ",
      archiveNote: "خانووە تایبەت و شوێنە میواندارییەکانی ئێستا لە قۆناغی نەخشەسازی و کڕینی بەرد و چاودێریی سایتدان.",
      nextLabel: "کەرەستەی بەرد و گێچ و داری پشت هەموو ژوورەکان بناسە.",
      nextMat: "کتێبخانەی کەرەستە",
      nextInq: "دەستپێکردنی پڕۆژە",
    },
    ar: {
      title: "الأعمال المنجزة<br>والدراسات",
      intro: "سبع دراسات معمارية كاملة إلى جانب سجل الاستوديو النشط—تشمل فيلات ساحلية وملاذات خشبية يابانية وترميمات تراثية وصالات ضيافة مقببة.",
      categories: { All: "الكل", Residential: "سكني", Hospitality: "ضيافة", Heritage: "تراثي" },
      views: { grid: "شبكة", editorial: "تحريري", index: "فهرس" },
      readMonograph: "اقرأ الدراسة",
      archiveTitle: "أعمال قيد التنفيذ والأرشيف",
      archiveNote: "مساكن خاصة ومساحات ضيافة تخضع حالياً للتوثيق المعماري وتوريد الأحجار والإشراف الميداني.",
      nextLabel: "استكشف لوحة الحجر والجص الجيري والأخشاب خلف كل غرفة.",
      nextMat: "مكتبة المواد",
      nextInq: "ابدأ مشروعاً",
    },
  };

  const MATERIALS_DATA = {
    en: {
      title: "Finish Samples<br>&amp; Patina",
      intro: "We specify living surfaces—hand-troweled mineral lime, porous Roman travertine, kiln-dried white oak, and unlacquered brass—chosen to soften under daylight and human touch over decades.",
      heading: "Finish Samples",
      labels: {
        origin: "Origin",
        finish: "Surface Finish",
        lead: "Lead Time",
        sampleBox: "Sample Box",
        available: "Available on Request",
        specifiedIn: "Specified In",
      },
      cats: { All: "All", Stone: "Stone", Plaster: "Plaster", Timber: "Timber", Joinery: "Joinery" },
      families: [
        "Lime & Clay Plasters",
        "Honed Stone & Masonry",
        "Kiln-Dried Timber",
        "Living Metals & Hardware",
      ],
    },
    ku: {
      title: "نموونەی کەرەستە<br>و ڕووکارەکان",
      intro: "ڕووکارە زیندووەکان هەڵدەبژێرین؛ گێچی کانزاییی دەستی، تراڤەرتینی سروشتی، داری بەڕووی وشککراو و مسێکی سروشتی کە لەگەڵ ڕووناکی و دەستلێداندا جوانتر دەبن.",
      heading: "نموونەی کەرەستەکان",
      labels: {
        origin: "سەرچاوە",
        finish: "ڕووکاری کۆتایی",
        lead: "کاتی ئامادەکردن",
        sampleBox: "سندووقی نموونە",
        available: "بە داواکاری بەردەستە",
        specifiedIn: "بەکارهاتووە لە",
      },
      cats: { All: "هەموو", Stone: "بەرد", Plaster: "گێچ و لیم", Timber: "دار", Joinery: "دارتاشی" },
      families: [
        "گێچ و لیمی کانزایی",
        "بەردی سروشتی و تاشراو",
        "داری وشککراوی تەلارسازی",
        "کانزا زیندووەکان و ئێکسسوارات",
      ],
    },
    ar: {
      title: "عينات التشطيبات<br>والباتينا",
      intro: "نعتمد الأسطح الحية—الجير المعدني المشغول يدوياً والترافرتين الروماني المسامي والبلوط الأبيض المجفف والنحاس غير المطلي—لتلين بمرور العقود تحت الضوء واللمس.",
      heading: "عينات التشطيبات",
      labels: {
        origin: "المنشأ",
        finish: "ملمس السطح",
        lead: "مدة التوريد",
        sampleBox: "صندوق العينات",
        available: "متوفر عند الطلب",
        specifiedIn: "استُخدم في",
      },
      cats: { All: "الكل", Stone: "حجر", Plaster: "جص", Timber: "خشب", Joinery: "نجارة" },
      families: [
        "الجص الجيري والطيني",
        "الأحجار المصقولة والبناء",
        "الأخشاب المجففة في الأفران",
        "المعادن الحية والإكسسوارات",
      ],
    },
  };

  const PRACTICE_DATA = {
    en: {
      thesis:
        "For over a decade, Telarsazan has shaped calm residential, hospitality, and gallery interiors anchored by light before ornament—uniting structural architecture, honest stone and timber, and bespoke 1:1 millwork into spaces built to age with quiet clarity.",
      photoCap: "Erbil studio drafting desk — section cuts, joinery details, and travertine samples.",
      caps: [
        ["Spatial Architecture", "Full interior envelope restructuring, threshold choreography, structural stair geometry, and window-reveal daylight modeling from schematic plan through permit set."],
        ["Bespoke Millwork & Joinery", "Every kitchen monolith, recessed library wall, and fluted oak elevation is shop-drawn to quarter-millimeter shadow gaps in direct collaboration with master cabinetmakers."],
        ["Material & Quarry Curation", "Direct sourcing of unfilled Roman travertine, hand-troweled slaked lime plaster, reclaimed timber, and sand-cast unlacquered brass hardware."],
        ["Lighting & Site Stewardship", "Low-glare 2200K–2700K architectural lighting plans paired with weekly on-site supervision from demolition through heirloom furniture and art placement."],
      ],
      processTitle: "Spatial Process",
      trackRes: "Private Residence (14–18 Mo)",
      trackHosp: "Hospitality & Gallery (9–12 Mo)",
      delivLabel: "Key Deliverables",
      ctaTitle: "Accepting four new residential and hospitality commissions for 2026–2027.",
      ctaBtn: "Submit a Commission Brief",
    },
    ku: {
      thesis:
        "زیاتر لە دەیەیەکە تەلارسازان دیزاینی ناوەوەی ماڵ و میوانداری و گەلەری دەکات بە پێشخستنی ڕووناکی لە پێش ڕازاندنەوە؛ یەکخستنی تەلارسازی و بەرد و داری سروشتی و دارتاشیی تایبەت بۆ شوێنێک کە بە ڕوونییەوە دەژی.",
      photoCap: "مێزی نەخشەسازیی ستۆدیۆی هەولێر — بڕگەی دیوار، وردەکاریی دارتاشی و نموونەی تراڤەرتین.",
      caps: [
        ["تەلارسازیی فەزا", "دووبارە داڕشتنەوەی پێکهاتەی ناوەوە، دیزاینی دەروازە و پلیکانە و خوێندنەوەی ڕووناکیی ڕۆژ لە بیرۆکەوە تا نەخشەی کۆتایی."],
        ["دارتاشیی تایبەت", "هەموو مێزی چێشتخانە، کتێبخانە و ڕووکاری داری بەڕووی خەتدار بە وردیی میلیمەتر لەگەڵ دارتاشەکان جێبەجێ دەکرێت."],
        ["هەڵبژاردنی بەرد و کەرەستە", "هاوردەکردنی ڕاستەوخۆی تراڤەرتین، گێچی لیمی دەستی، داری سروشتی و مسێکی نەپۆشراو."],
        ["ڕووناکی و چاودێریی سایت", "پلانی ڕووناکیی نەرمی 2200K–2700K لەگەڵ سەرپەرشتیی هەفتانە لە سەرەتای کارەوە تا دانانی کەلوپەل."],
      ],
      processTitle: "پرۆسەی دیزاینی فەزا",
      trackRes: "خانووی تایبەت (١٤–١٨ مانگ)",
      trackHosp: "میوانداری و گەلەری (٩–١٢ مانگ)",
      delivLabel: "بەرهەمە سەرەکییەکان",
      ctaTitle: "بۆ ساڵانی ٢٠٢٦–٢٠٢٧ چوار پڕۆژەی نوێی نیشتەجێبوون و میوانداری وەردەگرین.",
      ctaBtn: "ناردنی کورتەی پڕۆژە",
    },
    ar: {
      thesis:
        "لأكثر من عقد، صاغ تيلارسازان مساحات سكنية وفندقية وثقافية هادئة تضع الضوء قبل الزخرفة—موحدةً العمارة الإنشائية والحجر والخشب الصادقين والنجارة المصممة خصيصاً في فراغات تشيخ بوضوح وهدوء.",
      photoCap: "طاولة الرسم في استوديو أربيل — مقاطع معمارية وتفاصيل نجارة وعينات ترافرتين.",
      caps: [
        ["العمارة المكانية", "إعادة هيكلة الغلاف الداخلي وتنسيق العتبات وهندسة السلالم ودراسة إضاءة النهار من المخطط الأولي حتى رسومات التنفيذ."],
        ["النجارة المصممة خصيصاً", "كل جزيرة مطبخ ومكتبة غائرة وواجهة بلوط مخدد تُرسم تنفيذياً بدقة ربع مليمتر بالتعاون مع أمهر النجارين."],
        ["انتقاء المواد والمحاجر", "توريد مباشر للترافرتين الروماني والجص الجيري المشغول باليد والخشب المستصلح والنحاس غير المطلي."],
        ["الإضاءة والإشراف الميداني", "خطط إضاءة معمارية دافئة 2200K–2700K مع إشراف أسبوعي بالموقع من الهدم حتى توزيع الأثاث والأعمال الفنية."],
      ],
      processTitle: "المنهجية المكانية",
      trackRes: "مسكن خاص (١٤–١٨ شهراً)",
      trackHosp: "ضيافة ومعارض (٩–١٢ شهراً)",
      delivLabel: "المخرجات الأساسية",
      ctaTitle: "نستقبل أربعة مشاريع سكنية وفندقية جديدة لعامي ٢٠٢٦–٢٠٢٧.",
      ctaBtn: "إرسال موجز المشروع",
    },
  };

  const INQUIRIES_DATA = {
    en: {
      kicker: "(New commissions)",
      role: "Principal Architect",
      sub: "We take on a focused slate of ground-up residences, heritage restorations, and intimate hospitality interiors each year. Share your site details below and our studio will respond within 48 business hours.",
      lead: "Tell us about your site, timeline, and spatial ambitions.",
      scopes: ["Private Residence", "Heritage Restoration", "Hospitality / Salon", "Gallery / Cultural"],
      labels: {
        name: "Your Name *",
        email: "Email Address *",
        location: "Project Location *",
        budget: "Estimated Construction Scope",
        notes: "Spatial Brief & Target Timeline *",
      },
      placeholders: {
        name: "Havin Rasheed",
        email: "havin@domain.com",
        location: "Erbil, Kurdistan",
        notes: "Existing structure or raw land, approximate area, and desired start quarter...",
      },
      submit: "Submit Commission Brief",
      dossierTitle: "2026 Studio Dossier",
      dossierMeta: "Selected monographs, fee structure & process · PDF",
      dossierBtn: "Request Dossier ↗",
      faqKicker: "Frequently Asked",
      faqs: [
        ["Press & publication inquiries", "For high-resolution monograph photography, architectural drawings, or interview requests with Lanya Kareem, email press@telarsazan.studio with publication name and deadline."],
        ["Careers & studio portfolios", "We welcome portfolios from interior architects, technical detailers, and millwork specialists year-round. Send a single PDF under 12MB to studio@telarsazan.studio."],
        ["Artisan & quarry collaborations", "Ceramicists, stonemasons, metal foundries, and weavers are invited to submit physical finish samples to our Erbil material library by appointment."],
        ["Geographic reach & minimum scope", "While rooted in Erbil and Dubai, we work regionally and internationally (including Europe and Japan) on full architectural interiors and ground-up collaborations."],
      ],
      office1: ["Erbil Studio", "418 Empire Boulevard, Suite 3B", "Erbil, Kurdistan 44001", "By appointment · AST"],
      office2: ["Dubai Annex", "Building 7, Dubai Design District", "Dubai, UAE", "Material Library · Mon–Thu"],
      statusInvalid: "Please complete your name, valid email, project location, and brief notes.",
      statusSuccess: "Thank you, {name}. Your {scope} brief for {loc} has been logged—Lanya Kareem’s studio will reply to {email} within 48 business hours.",
      statusDossier: "Enter your email in the brief form to receive the 2026 Studio Capabilities Dossier PDF.",
    },
    ku: {
      kicker: "(پڕۆژەی نوێ)",
      role: "تەلارسازی سەرەکی",
      sub: "ساڵانە ژمارەیەکی دیاریکراو لە پڕۆژەی خانوو و نۆژەنکردنەوەی مێژوویی و میوانداری وەردەگرین. زانیارییەکانی شوێنەکەت لە خوارەوە بنووسە، لە ماوەی ٤٨ کاتژمێردا وەڵامت دەدەینەوە.",
      lead: "دەربارەی شوێن، کات و خەونەکانت بۆ فەزاکە پێمان بڵێ.",
      scopes: ["خانووی تایبەت", "نۆژەنکردنەوەی مێژوویی", "میوانداری / هۆڵ", "گەلەری / کولتووری"],
      labels: {
        name: "ناوی تۆ *",
        email: "ئیمەیڵ *",
        location: "شوێنی پڕۆژە *",
        budget: "بودجەی خەمڵێنراوی دروستکردن",
        notes: "کورتەی پڕۆژە و کاتی داواکراو *",
      },
      placeholders: {
        name: "هاڤین ڕەشید",
        email: "havin@domain.com",
        location: "هەولێر، کوردستان",
        notes: "بینای ئێستا یان زەویی خام، ڕووبەری نزیکەیی و کاتی دەستپێکردن...",
      },
      submit: "ناردنی کورتەی پڕۆژە",
      dossierTitle: "پەرتووکچەی ستۆدیۆ ٢٠٢٦",
      dossierMeta: "مۆنۆگرافە هەڵبژێردراوەکان، خەرجی و پرۆسە · PDF",
      dossierBtn: "داواکردنی فایل ↗",
      faqKicker: "پرسیارە باوەکان",
      faqs: [
        ["داواکاریی ڕۆژنامەوانی و بڵاوکردنەوە", "بۆ وێنەی بەرزکوالیتی و نەخشە و داواکاریی چاوپێکەوتن لەگەڵ لانیا کەریم، پەیوەندی بە press@telarsazan.studio بکە."],
        ["هەلی کار و پۆرتفۆلیۆ", "بەدرێژایی ساڵ پێشوازی لە پۆرتفۆلیۆی تەلارسازان و شارەزایانی دارتاشی دەکەین لە ڕێگەی studio@telarsazan.studio."],
        ["هاوکاریی هونەرمەند و کانەکانی بەرد", "سیرامیکسازان و بەردتاشان و وەستاکان دەتوانن نموونەی کارەکانیان بە مەوعید بنێرن بۆ کتێبخانەی کەرەستەکانمان لە هەولێر."],
        ["سنووری جوگرافی و قەبارەی کار", "بنکەی سەرەکیمان لە هەولێر و دوبەییە، بەڵام لە ئەورووپا و ژاپۆن و تەواوی ناوچەکەش کار دەکەین."],
      ],
      office1: ["ستۆدیۆی هەولێر", "٤١٨ بولێڤاردی ئیمپایەر، نهۆمی ٣", "هەولێر، کوردستان ٤٤٠٠١", "بە مەوعید · AST"],
      office2: ["نووسینگەی دوبەی", "باڵەخانەی ٧، گەڕەکی دیزاینی دوبەی", "دوبەی، ئیمارات", "کتێبخانەی کەرەستە · دوو–پێنج"],
      statusInvalid: "تکایە ناو، ئیمەیڵی دروست، شوێنی پڕۆژە و کورتەی داواکاری پڕبکەرەوە.",
      statusSuccess: "سوپاس {name}. داواکاریی {scope} بۆ {loc} تۆمارکرا؛ ستۆدیۆی لانیا کەریم لە ماوەی ٤٨ کاتژمێردا وەڵامی {email} دەداتەوە.",
      statusDossier: "ئیمەیڵەکەت لە فۆرمەکە بنووسە بۆ وەرگرتنی فایلی PDFی پەرتووکچەی ستۆدیۆ.",
    },
    ar: {
      kicker: "(مشاريع جديدة)",
      role: "المعمارية الرئيسية",
      sub: "نقبل مجموعة منتقاة من المساكن الجديدة والترميمات التراثية ومساحات الضيافة الحميمة كل عام. شاركنا تفاصيل موقعك وسيرد استوديو تيلارسازان خلال ٤٨ ساعة عمل.",
      lead: "أخبرنا عن موقعك والجدول الزمني وتطلعاتك المكانية.",
      scopes: ["مسكن خاص", "ترميم تراثي", "ضيافة / صالون", "معرض / ثقافي"],
      labels: {
        name: "الاسم الكامل *",
        email: "البريد الإلكتروني *",
        location: "موقع المشروع *",
        budget: "الميزانية التقديرية للتنفيذ",
        notes: "وصف المشروع والجدول المستهدف *",
      },
      placeholders: {
        name: "هافين رشيد",
        email: "havin@domain.com",
        location: "أربيل، كردستان",
        notes: "مبنى قائم أو أرض خام، المساحة التقريبية وموعد البدء المطلوب...",
      },
      submit: "إرسال موجز المشروع",
      dossierTitle: "ملف الاستوديو ٢٠٢٦",
      dossierMeta: "دراسات مختارة، هيكل الأتعاب والمنهجية · PDF",
      dossierBtn: "اطلب الملف ↗",
      faqKicker: "الأسئلة الشائعة",
      faqs: [
        ["الصحافة والنشر", "لصور المشاريع عالية الدقة والرسومات المعمارية أو طلبات المقابلات مع لانيا كريم، راسل press@telarsazan.studio."],
        ["الوظائف وملفات الأعمال", "نرحب بملفات المعماريين الداخليين ومتخصصي التفاصيل والنجارة على مدار العام عبر studio@telarsazan.studio."],
        ["التعاون مع الحرفيين والمحاجر", "ندعو الخزافين والحجّارين والنساجين لتقديم عينات مادية إلى مكتبة المواد في أربيل بموعد مسبق."],
        ["النطاق الجغرافي", "ينطلق عملنا من أربيل ودبي، وننفذ مشاريع معمارية متكاملة إقليمياً ودولياً بما في ذلك أوروبا واليابان."],
      ],
      office1: ["استوديو أربيل", "٤١٨ بوليفارد إمباير، جناح 3B", "أربيل، كردستان ٤٤٠٠١", "بموعد مسبق · AST"],
      office2: ["ملحق دبي", "مبنى ٧، حي دبي للتصميم", "دبي، الإمارات", "مكتبة المواد · الإثنين–الخميس"],
      statusInvalid: "يرجى إكمال الاسم والبريد الإلكتروني الصحيح وموقع المشروع وتفاصيل الموجز.",
      statusSuccess: "شكراً {name}. تم تسجيل طلب {scope} في {loc}؛ سيتواصل معك استوديو لانيا كريم عبر {email} خلال ٤٨ ساعة عمل.",
      statusDossier: "أدخل بريدك الإلكتروني في النموذج لتلقي ملف الاستوديو لعام ٢٠٢٦ بصيغة PDF.",
    },
  };

  const CASE_UI = {
    en: {
      highlights: "Highlights",
      scope: "Scope",
      commission: "Commission",
      artifactsTitle: "Floor Plans, Material Boards & Joinery",
      filters: { all: "All Studies (6)", plans: "Floor Plans", materials: "Material Boards", joinery: "Bespoke Joinery" },
      inspect: "Inspect Study",
      nextCommission: "Next Commission",
      portfolio: "Portfolio",
      studio: "Studio",
      specKeys: ["Primary Stone", "Timber & Joinery", "Wall Finish", "Lighting & Brass", "Floor Area"],
      footerLinks: ["Selected Commissions", "About & Studio Archive"],
    },
    ku: {
      highlights: "خاڵە دیارەکان",
      scope: "سنووری کار",
      commission: "زانیاریی پڕۆژە",
      artifactsTitle: "پلانی نهۆم، بۆردی کەرەستە و دارتاشی",
      filters: { all: "هەموو (٦)", plans: "پلانەکان", materials: "بۆردی کەرەستە", joinery: "دارتاشی" },
      inspect: "پشکنینی توێژینەوە",
      nextCommission: "پڕۆژەی داهاتوو",
      portfolio: "پۆرتفۆلیۆ",
      studio: "ستۆدیۆ",
      specKeys: ["بەردی سەرەکی", "دار و دارتاشی", "ڕووکاری دیوار", "ڕووناکی و مس", "ڕووبەر"],
      footerLinks: ["پڕۆژە هەڵبژێردراوەکان", "دەربارە و ئەرشیڤ"],
    },
    ar: {
      highlights: "أبرز المعالم",
      scope: "نطاق العمل",
      commission: "بيانات المشروع",
      artifactsTitle: "المخططات ولوحات المواد والنجارة",
      filters: { all: "الكل (٦)", plans: "المخططات", materials: "لوحات المواد", joinery: "النجارة الخاصة" },
      inspect: "استعراض الدراسة",
      nextCommission: "المشروع التالي",
      portfolio: "الأعمال",
      studio: "الاستوديو",
      specKeys: ["الحجر الرئيسي", "الأخشاب والنجارة", "تشطيب الجدران", "الإضاءة والنحاس", "المساحة"],
      footerLinks: ["المشاريع المختارة", "عن الاستوديو والأرشيف"],
    },
  };

  function detectInitialLang() {
    const urlLang = new URLSearchParams(window.location.search).get("lang");
    if (urlLang && SUPPORTED.includes(urlLang)) {
      try { localStorage.setItem(STORAGE_KEY, urlLang); } catch {}
      return urlLang;
    }
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved && SUPPORTED.includes(saved)) return saved;
    } catch {}
    return "en";
  }

  function getPageKey() {
    const p = window.location.pathname.split("/").pop() || "index.html";
    if (p.includes("work")) return "work";
    if (p.includes("materials")) return "materials";
    if (p.includes("practice")) return "practice";
    if (p.includes("about")) return "about";
    if (p.includes("inquiries")) return "inquiries";
    if (p.includes("case-study")) return "case-study";
    return "index";
  }

  let currentLang = detectInitialLang();

  function applyDocLang(lang) {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "en" ? "ltr" : "rtl";
  }

  function buildSwitcherMarkup(extraClass) {
    return `
      <div class="lang-switcher ${extraClass || ""}" role="group" aria-label="Language switcher">
        <button type="button" class="lang-btn" data-set-lang="en" aria-pressed="${currentLang === "en"}">EN</button>
        <button type="button" class="lang-btn" data-set-lang="ku" aria-pressed="${currentLang === "ku"}">کوردی</button>
        <button type="button" class="lang-btn" data-set-lang="ar" aria-pressed="${currentLang === "ar"}">عربي</button>
      </div>
    `;
  }

  function mountSwitchers() {
    const navActions = document.querySelector(".site-nav-actions");
    if (navActions && !navActions.querySelector(".lang-switcher")) {
      navActions.insertAdjacentHTML("afterbegin", buildSwitcherMarkup(""));
    }
    const dialogFoot = document.querySelector(".nav-dialog-foot");
    if (dialogFoot && !dialogFoot.querySelector(".lang-switcher")) {
      dialogFoot.insertAdjacentHTML("afterbegin", buildSwitcherMarkup("lang-switcher--dialog"));
    } else if (!dialogFoot) {
      const dialog = document.getElementById("nav-menu-dialog");
      if (dialog && !dialog.querySelector(".lang-switcher")) {
        const wrap = document.createElement("div");
        wrap.className = "nav-dialog-foot";
        wrap.innerHTML = buildSwitcherMarkup("lang-switcher--dialog");
        dialog.appendChild(wrap);
      }
    }
    const navList = document.querySelector(".nav-dialog-list");
    if (navList && !navList.querySelector('[href="./engineering.html"]')) {
      const liEng = document.createElement("li");
      liEng.className = "nav-dialog-item";
      liEng.innerHTML = `
        <a href="./engineering.html" class="nav-dialog-link">
          <span class="nav-dialog-link-main">
            <span class="nav-dialog-num">07.</span>
            <span class="nav-dialog-label" data-eng-nav-label>Engineering Tools</span>
          </span>
        </a>`;
      navList.appendChild(liEng);
    }
    if (navList && !navList.querySelector('[href="./dashboard.html"]')) {
      const li = document.createElement("li");
      li.className = "nav-dialog-item";
      li.innerHTML = `
        <a href="./dashboard.html" class="nav-dialog-link">
          <span class="nav-dialog-link-main">
            <span class="nav-dialog-num">08.</span>
            <span class="nav-dialog-label" data-dash-nav-label>Client Dashboard</span>
          </span>
        </a>`;
      navList.appendChild(li);
    }
    bindSwitcherClicks();
  }

  function bindSwitcherClicks() {
    document.querySelectorAll("[data-set-lang]").forEach((btn) => {
      if (btn.dataset.langBound) return;
      btn.dataset.langBound = "1";
      btn.addEventListener("click", () => {
        setLang(btn.getAttribute("data-set-lang"));
      });
    });
  }

  function syncSwitcherState(lang) {
    document.querySelectorAll("[data-set-lang]").forEach((btn) => {
      btn.setAttribute("aria-pressed", String(btn.getAttribute("data-set-lang") === lang));
    });
  }

  function applyChrome(lang, pageKey) {
    const c = CHROME[lang];
    const b = BRAND[lang];

    if (TITLES[pageKey]) {
      document.title = TITLES[pageKey][lang];
    }

    // Dynamic canonical, OpenGraph & Twitter URL/title/locale syncing
    try {
      const canonicalUrl = window.location.origin + window.location.pathname;
      let canLink = document.querySelector('link[rel="canonical"]');
      if (!canLink) {
        canLink = document.createElement("link");
        canLink.rel = "canonical";
        document.head.appendChild(canLink);
      }
      canLink.href = canonicalUrl;

      const setMeta = (selector, attrName, attrVal, content) => {
        let m = document.querySelector(selector);
        if (!m) {
          m = document.createElement("meta");
          m.setAttribute(attrName, attrVal);
          document.head.appendChild(m);
        }
        m.setAttribute("content", content);
      };
      setMeta('meta[property="og:url"]', "property", "og:url", canonicalUrl);
      setMeta('meta[property="og:title"]', "property", "og:title", document.title);
      setMeta('meta[name="twitter:title"]', "name", "twitter:title", document.title);
      setMeta(
        'meta[property="og:locale"]',
        "property",
        "og:locale",
        lang === "ku" ? "ckb_IQ" : lang === "ar" ? "ar_IQ" : "en_US"
      );
    } catch {}

    // Header buttons
    const navAbout = document.querySelector(".nav-about-btn");
    if (navAbout) {
      const href = navAbout.getAttribute("href") || "";
      navAbout.textContent = href.includes("about") ? c.navAbout : c.navHome;
    }

    const backLink = document.querySelector(".site-back-link span:last-child");
    if (backLink) backLink.textContent = c.navBackSelected;

    const menuBtn = document.getElementById("nav-menu-btn");
    if (menuBtn) {
      const exp = menuBtn.getAttribute("aria-expanded") === "true";
      menuBtn.setAttribute("aria-label", exp ? c.navMenuClose : c.navMenuOpen);
    }

    // Dialog nav items
    document.querySelectorAll(".nav-dialog-item .nav-dialog-label").forEach((el, idx) => {
      if (el.hasAttribute("data-eng-nav-label")) {
        el.textContent = lang === "ku" ? "ئامرازەکانی ئەندازیاری" : lang === "ar" ? "أدوات الهندسة" : "Engineering Tools";
      } else if (el.hasAttribute("data-dash-nav-label")) {
        el.textContent = lang === "ku" ? "داشبۆردی کڕیار" : lang === "ar" ? "لوحة العميل" : "Client Dashboard";
      } else if (c.navItems[idx]) {
        el.textContent = c.navItems[idx];
      }
    });

    const navCta = document.querySelector(".nav-dialog-cta span");
    if (navCta) navCta.textContent = c.navCta;

    // Shared Footer
    document.querySelectorAll(".footer-col-heading").forEach((el, idx) => {
      if (c.footerCols[idx]) el.textContent = c.footerCols[idx];
    });

    document.querySelectorAll(".footer-col-link").forEach((el) => {
      const href = el.getAttribute("href") || "";
      const isCopy = el.hasAttribute("data-copy-email");
      if (isCopy) {
        el.textContent = c.footerLinks.copyEmail;
        el.setAttribute("data-copy-email", b.email);
      } else if (href.includes("case-study.html")) {
        el.textContent = c.footerLinks.caseStudies;
      } else if (href.includes("work.html")) {
        const txt = el.textContent.trim();
        el.textContent = /Selected|هەڵبژێردراو|المختار/i.test(txt)
          ? (pageKey === "index" ? c.footerLinks.selected : c.footerLinks.selectedWork)
          : c.footerLinks.caseStudies;
      } else if (href.includes("materials.html")) {
        el.textContent = pageKey === "index" && el.closest("ul")?.querySelectorAll("li").length === 3
          ? c.footerLinks.materialLibrary
          : c.footerLinks.materiality;
      } else if (href.includes("practice.html#process")) {
        el.textContent = c.footerLinks.spatialProcess;
      } else if (href.includes("about.html")) {
        el.textContent = c.footerLinks.aboutArchitect;
      } else if (href.includes("practice.html")) {
        el.textContent = c.footerLinks.practice;
      } else if (href.includes("index.html")) {
        el.textContent = c.footerLinks.editorialHome;
      } else if (href.includes("inquiries.html")) {
        el.textContent = c.footerLinks.inquiries;
      } else if (href === "#top") {
        el.textContent = c.footerLinks.backToTop;
      }
    });

    const newsHead = document.getElementById("footer-heading");
    if (newsHead) newsHead.textContent = c.newsletterHeading;

    const newsInput = document.getElementById("footer-email");
    if (newsInput) newsInput.placeholder = c.newsletterPlaceholder;

    const wordmark = document.querySelector(".footer-wordmark");
    if (wordmark) {
      wordmark.textContent = b.wordmark;
      wordmark.setAttribute("aria-label", b.studio);
    }

    // Case-study compact footer
    const caseBrand = document.querySelector(".case-footer-brand");
    if (caseBrand) caseBrand.textContent = b.fullUpper;
    const caseNote = document.querySelector(".case-footer-note");
    if (caseNote) caseNote.textContent = b.region;
  }

  function applyAboutPage(lang) {
    const d = ABOUT_DATA[lang];
    if (!d) return;
    const setH = (sel, html) => { const el = document.querySelector(sel); if (el) el.innerHTML = html; };
    const setT = (sel, txt) => { const el = document.querySelector(sel); if (el) el.textContent = txt; };

    setH(".about-lead-essay", d.leadEssay);
    setH(".about-chapter-kicker", d.kicker);
    setT("#about-scroll-cue span:first-child", d.readBio);
    setT(".about-display-word", d.displayWord);
    setT(".about-folio-bar span:last-child", d.folioLeft);
    setT(".about-right-folio span:first-child", d.archiveFolio);

    document.querySelectorAll(".about-section-kicker").forEach((el, i) => {
      if (d.sections[i]) el.textContent = d.sections[i];
    });

    const practiceProses = document.querySelectorAll('[aria-labelledby="bio-practice-heading"] .about-prose');
    if (practiceProses[0]) practiceProses[0].innerHTML = d.prose1;
    if (practiceProses[1]) practiceProses[1].textContent = d.prose2;

    const discRows = document.querySelectorAll('[aria-labelledby="bio-capabilities-heading"] .about-list-row');
    discRows.forEach((row, i) => {
      const item = d.disciplines[i];
      if (!item) return;
      const k = row.querySelector(".about-list-key");
      const v = row.querySelector(".about-list-val");
      if (k) k.textContent = item[0];
      if (v) v.innerHTML = `${item[1]}<span class="about-list-note">${item[2]}</span>`;
    });

    const talkRows = document.querySelectorAll('[aria-labelledby="bio-talks-heading"] .about-list-row');
    talkRows.forEach((row, i) => {
      const item = d.lectures[i];
      if (!item) return;
      const k = row.querySelector(".about-list-key");
      const v = row.querySelector(".about-list-val");
      if (k) k.textContent = item[0];
      if (v) v.innerHTML = `${item[1]}<span class="about-list-note">${item[2]}</span>`;
    });

    setT('[aria-labelledby="bio-connect-heading"] .about-prose', d.commissionsProse);
    setT(".about-btn-primary span:first-child", d.ctaPrimary);
    setT(".about-btn-secondary span", d.ctaSecondary);

    document.querySelectorAll(".about-caption-btn").forEach((btn, i) => {
      if (d.captions[i]) btn.textContent = d.captions[i];
    });
  }

  function applyPracticePage(lang) {
    const d = PRACTICE_DATA[lang];
    if (!d) return;
    const setT = (sel, txt) => { const el = document.querySelector(sel); if (el) el.textContent = txt; };
    setT("#approach-heading", d.thesis);
    setT(".approach-photo-cap", d.photoCap);
    document.querySelectorAll(".cap-cell").forEach((cell, i) => {
      if (!d.caps[i]) return;
      const t = cell.querySelector(".cap-title");
      const b = cell.querySelector(".cap-body");
      if (t) t.textContent = d.caps[i][0];
      if (b) b.textContent = d.caps[i][1];
    });
    setT("#process-heading", d.processTitle);
    const trackBtns = document.querySelectorAll(".track-btn");
    if (trackBtns[0]) trackBtns[0].textContent = d.trackRes;
    if (trackBtns[1]) trackBtns[1].textContent = d.trackHosp;
    setT(".practice-cta h2", d.ctaTitle);
    setT(".practice-cta .pill-cta span:first-child", d.ctaBtn);
  }

  function applyInquiriesPage(lang) {
    const d = INQUIRIES_DATA[lang];
    const b = BRAND[lang];
    if (!d) return;
    const setT = (sel, txt) => { const el = document.querySelector(sel); if (el) el.textContent = txt; };
    setT("#direct-heading", d.kicker);
    const dir = document.querySelector(".direct-block");
    if (dir) {
      dir.innerHTML = `${b.architect}<br>${d.role}<br><a href="mailto:${b.email}" class="direct-email-link">${b.email}</a>`;
    }
    setT(".direct-sub", d.sub);
    setT(".brief-lead", d.lead);
    document.querySelectorAll(".scope-pill").forEach((pill, i) => {
      if (d.scopes[i]) pill.textContent = d.scopes[i];
    });
    setT('label[for="inq-name"]', d.labels.name);
    setT('label[for="inq-email"]', d.labels.email);
    setT('label[for="inq-location"]', d.labels.location);
    setT('label[for="inq-budget"]', d.labels.budget);
    setT('label[for="inq-notes"]', d.labels.notes);

    const n = document.getElementById("inq-name");
    const e = document.getElementById("inq-email");
    const l = document.getElementById("inq-location");
    const t = document.getElementById("inq-notes");
    if (n) n.placeholder = d.placeholders.name;
    if (e) e.placeholder = d.placeholders.email;
    if (l) l.placeholder = d.placeholders.location;
    if (t) t.placeholder = d.placeholders.notes;

    setT(".brief-submit span:first-child", d.submit);
    setT(".dossier-title", d.dossierTitle);
    setT(".dossier-meta", d.dossierMeta);
    setT("#dossier-btn", d.dossierBtn);
    setT(".section-kicker", d.faqKicker);

    document.querySelectorAll(".faq-item").forEach((item, i) => {
      if (!d.faqs[i]) return;
      const trigSpan = item.querySelector(".faq-trigger span:first-child");
      const panel = item.querySelector(".faq-panel");
      if (trigSpan) trigSpan.textContent = d.faqs[i][0];
      if (panel) panel.textContent = d.faqs[i][1];
    });

    const offices = document.querySelectorAll(".studio-offices > div");
    if (offices[0]) offices[0].innerHTML = `<strong>${d.office1[0]}</strong>${d.office1[1]}<br>${d.office1[2]}<br>${d.office1[3]}`;
    if (offices[1]) offices[1].innerHTML = `<strong>${d.office2[0]}</strong>${d.office2[1]}<br>${d.office2[2]}<br>${d.office2[3]}`;
  }

  function applyCaseStudyUi(lang) {
    const d = CASE_UI[lang];
    if (!d) return;
    const labels = document.querySelectorAll(".case-meta-group-label");
    if (labels[0]) labels[0].textContent = d.highlights;
    if (labels[1]) labels[1].textContent = d.scope;
    if (labels[2]) labels[2].textContent = d.commission;
    const artH = document.getElementById("artifacts-heading");
    if (artH) artH.textContent = d.artifactsTitle;
    document.querySelectorAll(".artifact-filter-btn").forEach((btn) => {
      const f = btn.getAttribute("data-filter");
      if (d.filters[f]) btn.textContent = d.filters[f];
    });
    document.querySelectorAll(".artifact-card-action").forEach((el) => {
      el.innerHTML = `${d.inspect} <span aria-hidden="true">→</span>`;
    });
    const colTitles = document.querySelectorAll(".case-footer-col-title");
    if (colTitles[0]) colTitles[0].textContent = d.nextCommission;
    if (colTitles[1]) colTitles[1].textContent = d.portfolio;
    if (colTitles[2]) colTitles[2].textContent = d.studio;
    document.querySelectorAll(".colophon-key").forEach((el, i) => {
      if (d.specKeys[i]) el.textContent = d.specKeys[i];
    });
    const portfolioColLinks = document.querySelectorAll(".case-footer-grid > div:nth-child(3) .case-footer-link");
    if (portfolioColLinks[0]) portfolioColLinks[0].textContent = d.footerLinks[0];
    if (portfolioColLinks[1]) portfolioColLinks[1].textContent = d.footerLinks[1];
  }

  function applyStaticPage(lang) {
    const pageKey = getPageKey();
    applyDocLang(lang);
    syncSwitcherState(lang);
    applyChrome(lang, pageKey);

    if (pageKey === "about") applyAboutPage(lang);
    else if (pageKey === "practice") applyPracticePage(lang);
    else if (pageKey === "inquiries") applyInquiriesPage(lang);
    else if (pageKey === "case-study") applyCaseStudyUi(lang);

    window.dispatchEvent(new CustomEvent("diwan:langchange", { detail: { lang, pageKey } }));
  }

  function setLang(lang) {
    if (!SUPPORTED.includes(lang)) return;
    currentLang = lang;
    try { localStorage.setItem(STORAGE_KEY, lang); } catch {}
    applyStaticPage(lang);
  }

  // Expose public API for inline page renderers
  window.DIWAN_I18N = {
    getLang: () => currentLang,
    setLang,
    BRAND,
    CHROME,
    INDEX_DATA,
    WORK_DATA,
    MATERIALS_DATA,
    PRACTICE_DATA,
    INQUIRIES_DATA,
    ABOUT_DATA,
    CASE_UI,
    applyAll: () => applyStaticPage(currentLang),
  };

  // Apply dir/lang immediately to avoid flash
  applyDocLang(currentLang);

  function boot() {
    mountSwitchers();
    applyStaticPage(currentLang);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
