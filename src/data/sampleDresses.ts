export interface SampleDress {
  id: string;
  nameBn: string;
  nameEn: string;
  category: 'traditional' | 'gown' | 'modern' | 'casual' | 'bridal';
  categoryLabelBn: string;
  imageUrl: string;
  thumbnailUrl: string;
  descriptionBn: string;
  descriptionEn: string;
  styles: string[];
  fabrics: string[];
  occasions: string[];
  fabricWidth: string;
  estimatedFabric: string;
  garmentSize: string;
  measurements: {
    height: string;
    weight: string;
    bust: string;
    waist: string;
    hip: string;
    back: string;
  };
  bodyType: string;
  patternDetails: {
    seamAllowance: string;
    dartType: string;
    pleatDepth: string;
    easeAmount: string;
    hemAllowance: string;
    constructionType: string;
  };
  garmentDetails: {
    lining: boolean;
    interfacing: boolean;
    constructionTechniques: string;
    customTechnique?: string;
  };
  avatarConfig: {
    bodyType: string;
    skinTone: string;
    hairColor: string;
    hairstyle: string;
    faceType: string;
  };
  suggestedNotesBn: string;
  tags: string[];
  highlight: string;
}

export const SAMPLE_DRESSES: SampleDress[] = [
  {
    id: 'desi-silk-lehenga-kameez',
    nameBn: 'বেনারসি সিল্ক রাজকীয় জামদানি ফ্রক',
    nameEn: 'Royal Banarasi Silk Jamdani Gown',
    category: 'traditional',
    categoryLabelBn: 'ঐতিহ্যবাহী ও দেশি',
    imageUrl: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=1000&q=80',
    thumbnailUrl: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=400&q=80',
    descriptionBn: 'জমকালো সোনালী জরি কাজের বেনারসি সিল্ক বডিস ও ঘেরযুক্ত ঐতিহ্যবাহী জামদানি ফ্লেয়ার স্কার্ট।',
    descriptionEn: 'Regal South Asian Banarasi silk bodice with flared gold-embroidered Jamdani silhouette.',
    styles: ['কামিজ (Kameez)', 'Maxi', 'A-line'],
    fabrics: ['সিল্ক (Silk)', 'জর্জেট (Georgette)'],
    occasions: ['দেশি পোশাক (Cultural)', 'বিয়ে (Bridal)'],
    fabricWidth: '৪৪ ইঞ্চি',
    estimatedFabric: '৪.২',
    garmentSize: 'M',
    measurements: {
      height: '165',
      weight: '62',
      bust: '92',
      waist: '74',
      hip: '98',
      back: '40'
    },
    bodyType: 'ঘড়ির মতো (Hourglass)',
    patternDetails: {
      seamAllowance: '২.০ সেমি',
      dartType: 'প্রিন্সেস সিম (Princess Seam)',
      pleatDepth: 'বক্স প্লিট (Box Pleats)',
      easeAmount: '৬ সেমি',
      hemAllowance: '৪ সেমি',
      constructionType: 'ভারী জরির কাজ (Embroidered Standard)'
    },
    garmentDetails: {
      lining: true,
      interfacing: true,
      constructionTechniques: 'সুতি মলমল লাইনিং ও ক্যানক্যান নেট'
    },
    avatarConfig: {
      bodyType: 'Curvy',
      skinTone: '#d89e7c',
      hairColor: '#1c1917',
      hairstyle: 'Long Waves',
      faceType: 'Oval'
    },
    suggestedNotesBn: 'গলার ডিপ ৭ সেমি, হাতা থ্রি-কোয়ার্টার উইথ জরি বর্ডার। স্কার্টে বাড়তি ঘেরের জন্য ৬টি প্যানেল কলি।',
    tags: ['সিল্ক', 'জরি', 'উৎসব', 'জামদানি'],
    highlight: 'শীর্ষ ট্রেন্ডিং দেশি উৎসব লুক'
  },
  {
    id: 'velvet-royal-ballgown',
    nameBn: 'রয়্যাল এমারেল্ড ভেলভেট বলগাউন',
    nameEn: 'Emerald Royal Velvet Evening Ballgown',
    category: 'gown',
    categoryLabelBn: 'পার্টি ও গাউন',
    imageUrl: 'https://images.unsplash.com/photo-1566174053879-31528523f8ae?auto=format&fit=crop&w=1000&q=80',
    thumbnailUrl: 'https://images.unsplash.com/photo-1566174053879-31528523f8ae?auto=format&fit=crop&w=400&q=80',
    descriptionBn: 'গভীর পান্না সবুজ ভারী ভেলভেটের অফ-শোল্ডার করসেট বডিস ও রাজকীয় ফ্লোর-লেন্থ বলগাউন।',
    descriptionEn: 'Deep emerald heavy velvet off-shoulder structured corset ballgown with sweeping hemline.',
    styles: ['Ballgown'],
    fabrics: ['ভেলভেট (Velvet)'],
    occasions: ['পার্টি (Party)', 'ফরমাল (Formal)'],
    fabricWidth: '৬০ ইঞ্চি',
    estimatedFabric: '৫.০',
    garmentSize: 'M',
    measurements: {
      height: '168',
      weight: '60',
      bust: '90',
      waist: '70',
      hip: '96',
      back: '39'
    },
    bodyType: 'ঘড়ির মতো (Hourglass)',
    patternDetails: {
      seamAllowance: '১.৫ সেমি',
      dartType: 'বোনড করসেট সিম (Boned Seams)',
      pleatDepth: 'ইনভার্টেড প্লিট (Inverted Pleat)',
      easeAmount: '৩ সেমি',
      hemAllowance: '৩.৫ সেমি',
      constructionType: 'প্রিমিয়াম ভেলভেট কনস্ট্রাকশন'
    },
    garmentDetails: {
      lining: true,
      interfacing: true,
      constructionTechniques: 'স্যাটিন লাইনিং ও হর্সহেয়ার ব্রেইড হেম'
    },
    avatarConfig: {
      bodyType: 'Athletic',
      skinTone: '#e8beac',
      hairColor: '#262626',
      hairstyle: 'Updo Bun',
      faceType: 'Oval'
    },
    suggestedNotesBn: 'ওয়েস্টলাইনে সুইটহার্ট নেকলাইন ও ইন্টারনাল ওয়েস্ট টেপ যোগ করতে হবে।',
    tags: ['ভেলভেট', 'বলগাউন', 'লাক্সারি', 'পার্টি'],
    highlight: 'রেড কার্পেট ও গালা নাইট স্পেশাল'
  },
  {
    id: 'champagne-silk-cocktail',
    nameBn: 'শ্যাম্পেন সিল্ক এ-লাইন ককটেল ড্রেস',
    nameEn: 'Champagne Silk A-Line Cocktail Dress',
    category: 'gown',
    categoryLabelBn: 'পার্টি ও গাউন',
    imageUrl: 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=1000&q=80',
    thumbnailUrl: 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=400&q=80',
    descriptionBn: 'হালকা শ্যাম্পেন গোল্ডেন মোলায়েম সিল্কের ফ্লোয়িং এ-লাইন ড্র্যাপড পার্টি ড্রেস।',
    descriptionEn: 'Lustrous champagne gold fluid silk midi A-line dress with cowl neckline and soft drape.',
    styles: ['A-line', 'Midi'],
    fabrics: ['সিল্ক (Silk)'],
    occasions: ['পার্টি (Party)', 'ক্যাজুয়াল (Casual)'],
    fabricWidth: '৫৪ ইঞ্চি',
    estimatedFabric: '২.৮',
    garmentSize: 'S',
    measurements: {
      height: '162',
      weight: '54',
      bust: '86',
      waist: '68',
      hip: '92',
      back: '38'
    },
    bodyType: 'ঘড়ির মতো (Hourglass)',
    patternDetails: {
      seamAllowance: '১.৫ সেমি',
      dartType: 'কোমর ডার্ট (Waist Darts)',
      pleatDepth: 'নেই',
      easeAmount: '৫ সেমি',
      hemAllowance: '২.৫ সেমি',
      constructionType: 'বায়াস কাট ফিনিশ (Bias Cut)'
    },
    garmentDetails: {
      lining: true,
      interfacing: false,
      constructionTechniques: 'ফ্রেঞ্চ সিম ও রোল্ড বেবি হেম'
    },
    avatarConfig: {
      bodyType: 'Slim',
      skinTone: '#f3cbb0',
      hairColor: '#44403c',
      hairstyle: 'Bob',
      faceType: 'Heart'
    },
    suggestedNotesBn: 'বায়াস কাটিং প্যাটার্নে সিল্কের প্রাকৃতিক ড্র্যাপ বজায় রাখুন। লুকানো জিপার পিঠের মাঝে।',
    tags: ['সিল্ক', 'ককটেল', 'এ-লাইন', 'মডার্ন'],
    highlight: 'পারফেক্ট ইভনিং সোয়ারে'
  },
  {
    id: 'boho-chiffon-maxi',
    nameBn: 'সামার বোহো ফ্লোরাল শিফন ম্যাক্সি',
    nameEn: 'Summer Floral Chiffon Bohemian Maxi',
    category: 'casual',
    categoryLabelBn: 'ক্যাজুয়াল ও সামার',
    imageUrl: 'https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?auto=format&fit=crop&w=1000&q=80',
    thumbnailUrl: 'https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?auto=format&fit=crop&w=400&q=80',
    descriptionBn: 'উড়ন্ত শিফনের রোমান্টিক ফ্লোরাল প্রিন্ট, ভি-নেক র‍্যাপ ওয়েস্টলাইন ও টায়ার্ড ফ্লেয়ার স্কার্ট।',
    descriptionEn: 'Breezy multi-tiered floral chiffon maxi dress with wrap waist tie and fluttering sleeves.',
    styles: ['Maxi', 'Wrap'],
    fabrics: ['শিফন (Chiffon)', 'সুতি (Cotton)'],
    occasions: ['ক্যাজুয়াল (Casual)', 'পার্টি (Party)'],
    fabricWidth: '৪৪ ইঞ্চি',
    estimatedFabric: '৩.৮',
    garmentSize: 'M',
    measurements: {
      height: '165',
      weight: '58',
      bust: '88',
      waist: '72',
      hip: '95',
      back: '39'
    },
    bodyType: 'ঘড়ির মতো (Hourglass)',
    patternDetails: {
      seamAllowance: '১.২ সেমি',
      dartType: 'গ্যাদারস (Gathers)',
      pleatDepth: 'কুঁচি (Shirring/Gathers)',
      easeAmount: '৮ সেমি',
      hemAllowance: '২ সেমি',
      constructionType: 'ফ্লোয়িং টায়ার্ড সিম'
    },
    garmentDetails: {
      lining: true,
      interfacing: false,
      constructionTechniques: 'সুতি বাটার লাইনিং উইথ ইলাস্টিক স্মকিং'
    },
    avatarConfig: {
      bodyType: 'Athletic',
      skinTone: '#e0a986',
      hairColor: '#78350f',
      hairstyle: 'Loose Curls',
      faceType: 'Round'
    },
    suggestedNotesBn: 'হাতা ফ্লাটার বা বেল স্লিভ কাট। স্কার্টে ৩টি টায়ার কুঁচি প্যাটার্ন।',
    tags: ['শিফন', 'ম্যাক্সি', 'বোহো', 'সামার'],
    highlight: 'আরামদায়ক ডে-আউট ও ভ্রমণ ফ্যাশন'
  },
  {
    id: 'modern-blazer-dress',
    nameBn: 'স্ট্রাকচার্ড ডাবল-ব্রেস্টেড ব্লেজার ড্রেস',
    nameEn: 'Structured Double-Breasted Blazer Dress',
    category: 'modern',
    categoryLabelBn: 'মডার্ন ও ফরমাল',
    imageUrl: 'https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=1000&q=80',
    thumbnailUrl: 'https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=400&q=80',
    descriptionBn: 'শার্প পিক ল্যাপেল, প্যাডেড শোল্ডার ও ধাতব বোতামযুক্ত আধুনিক পাওয়ার স্যুট ব্লেজার ড্রেস।',
    descriptionEn: 'Sharp tailored double-breasted power blazer dress with structured shoulders and horn buttons.',
    styles: ['Sheath', 'Mini'],
    fabrics: ['লিনেন (Linen)', 'সুতি (Cotton)'],
    occasions: ['অফিস (Office)', 'ফরমাল (Formal)'],
    fabricWidth: '৫৪ ইঞ্চি',
    estimatedFabric: '২.৬',
    garmentSize: 'M',
    measurements: {
      height: '170',
      weight: '60',
      bust: '90',
      waist: '70',
      hip: '94',
      back: '41'
    },
    bodyType: 'ঘড়ির মতো (Hourglass)',
    patternDetails: {
      seamAllowance: '১.৫ সেমি',
      dartType: 'ওয়েস্ট অ্যান্ড প্রিন্সেস ডার্ট',
      pleatDepth: 'নেই',
      easeAmount: '৪ সেমি',
      hemAllowance: '৩ সেমি',
      constructionType: 'টেইলরড স্যুট জ্যাকেট মেথড'
    },
    garmentDetails: {
      lining: true,
      interfacing: true,
      constructionTechniques: 'ফিউজড ক্যানভাস কলার ও ফুল ভিসকস লাইনিং'
    },
    avatarConfig: {
      bodyType: 'Athletic',
      skinTone: '#ecd0bf',
      hairColor: '#0f172a',
      hairstyle: 'Sleek Straight',
      faceType: 'Square'
    },
    suggestedNotesBn: 'শোল্ডারে ৬ মিমি ফোম প্যাড বসান। দুটি সাইড জেট পকেট এবং ভিতরে একটি সিক্রেট পকেট।',
    tags: ['ব্লেজার', 'ফরমাল', 'কর্পোরেট', 'স্ট্রাকচার্ড'],
    highlight: 'কনফিডেন্ট পাওয়ার ড্রেসিং'
  },
  {
    id: 'lace-bridal-mermaid',
    nameBn: 'ফ্রেঞ্চ লেস এমব্রয়ডারি ব্রাইডাল গাউন',
    nameEn: 'French Lace Embroidered Mermaid Bridal Gown',
    category: 'bridal',
    categoryLabelBn: 'বিয়ে ও ব্রাইডাল',
    imageUrl: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1000&q=80',
    thumbnailUrl: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=400&q=80',
    descriptionBn: 'হাতে বোনা ফ্রেঞ্চ লেসের জটিল অলংকরণ, ইলিউশন নেকলাইন ও ফ্লোর ট্রেইলসহ মারমেইড কাট।',
    descriptionEn: 'Intricately handcrafted French lace mermaid bridal gown with illusion neckline and cathedral train.',
    styles: ['Bodycon', 'Maxi'],
    fabrics: ['লেস (Lace)', 'সিল্ক (Silk)'],
    occasions: ['বিয়ে (Bridal)'],
    fabricWidth: '৫৪ ইঞ্চি',
    estimatedFabric: '৪.৫',
    garmentSize: 'S',
    measurements: {
      height: '166',
      weight: '55',
      bust: '88',
      waist: '66',
      hip: '94',
      back: '39'
    },
    bodyType: 'ঘড়ির মতো (Hourglass)',
    patternDetails: {
      seamAllowance: '১.৫ সেমি',
      dartType: 'ফিটেড মারমেইড সিম',
      pleatDepth: 'গোদাত ট্রেইল ফ্লেয়ার',
      easeAmount: '২ সেমি',
      hemAllowance: '৩ সেমি',
      constructionType: 'ব্রাইডাল কুচুর লেস অ্যাপ্লিকে'
    },
    garmentDetails: {
      lining: true,
      interfacing: true,
      constructionTechniques: 'ডাবল সিল্ক অর্গানজা আন্ডারলেয়ার ও লুকানো করসেট'
    },
    avatarConfig: {
      bodyType: 'Slim',
      skinTone: '#f5d0bd',
      hairColor: '#3f3f46',
      hairstyle: 'Braided Chignon',
      faceType: 'Oval'
    },
    suggestedNotesBn: 'হাঁটুর নিচ থেকে ফ্লেয়ার ট্রেইল শুরু। লেসের স্ক্যালপ বর্ডার অক্ষত রেখে হেম ফিনিশিং।',
    tags: ['লেস', 'ব্রাইডাল', 'মারমেইড', 'ওয়েডিং'],
    highlight: 'পরম নান্দনিক বিয়ের কুচুর'
  },
  {
    id: 'desi-anarkali-suit',
    nameBn: 'লাক্সারি জর্জেট আনারকলি ফ্লেয়ার্ড স্যুট',
    nameEn: 'Luxury Georgette Flared Anarkali Suit',
    category: 'traditional',
    categoryLabelBn: 'ঐতিহ্যবাহী ও দেশি',
    imageUrl: 'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=1000&q=80',
    thumbnailUrl: 'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=400&q=80',
    descriptionBn: '৩২-কলি ঘেরযুক্ত ভারী জর্জেট আনারকলি কামিজ, এমব্রয়ডার্ড ইয়োক ও চোলি ফিটিংসহ।',
    descriptionEn: 'Opulent 32-panel flared Georgette Anarkali dress with embroidered neckline yoke.',
    styles: ['কামিজ (Kameez)', 'A-line'],
    fabrics: ['জর্জেট (Georgette)', 'সিল্ক (Silk)'],
    occasions: ['দেশি পোশাক (Cultural)', 'পার্টি (Party)'],
    fabricWidth: '৪৪ ইঞ্চি',
    estimatedFabric: '৪.৫',
    garmentSize: 'M',
    measurements: {
      height: '164',
      weight: '62',
      bust: '92',
      waist: '76',
      hip: '100',
      back: '40'
    },
    bodyType: 'ঘড়ির মতো (Hourglass)',
    patternDetails: {
      seamAllowance: '২.০ সেমি',
      dartType: '৩২ কলি কাটিং সিম',
      pleatDepth: 'নেই',
      easeAmount: '৫ সেমি',
      hemAllowance: '৩.৫ সেমি',
      constructionType: 'মাল্টি-প্যানেল ট্র্যাডিশনাল ড্রাফটিং'
    },
    garmentDetails: {
      lining: true,
      interfacing: true,
      constructionTechniques: 'স্যাটিন ক্র্যাপ লাইনিং ও জড়ানো সোনালী লেস বর্ডার'
    },
    avatarConfig: {
      bodyType: 'Curvy',
      skinTone: '#cb8e67',
      hairColor: '#171717',
      hairstyle: 'Side Braid',
      faceType: 'Round'
    },
    suggestedNotesBn: 'কামিজের মোট দৈর্ঘ্য ১২৫ সেমি। প্রতি কলির নিচের চওড়া ১৮ সেমি যাতে মোট ঘের প্রায় ১৮০ ইঞ্চি হয়।',
    tags: ['আনারকলি', 'কামিজ', 'জর্জেট', 'কলিদার'],
    highlight: 'ঐতিহ্য ও আধুনিকতার মেলবন্ধন'
  },
  {
    id: 'linen-everyday-shirtdress',
    nameBn: 'ন্যাচারাল পিওর লিনেন ক্যাজুয়াল শার্ট ড্রেস',
    nameEn: 'Natural Pure Linen Everyday Shirt Dress',
    category: 'casual',
    categoryLabelBn: 'ক্যাজুয়াল ও সামার',
    imageUrl: 'https://images.unsplash.com/photo-1502716119720-b23a93e5fe1b?auto=format&fit=crop&w=1000&q=80',
    thumbnailUrl: 'https://images.unsplash.com/photo-1502716119720-b23a93e5fe1b?auto=format&fit=crop&w=400&q=80',
    descriptionBn: 'শ্বাসপ্রশ্বাসযোগ্য পিওর লিনেন, স্ট্যান্ড কলার, সেলফ-ফ্যাব্রিক বেল্ট ও কার্ভড শার্ট হেম।',
    descriptionEn: 'Breathable pure natural linen relaxed shirt dress with mandarin collar and cloth belt.',
    styles: ['Shift'],
    fabrics: ['লিনেন (Linen)', 'সুতি (Cotton)'],
    occasions: ['ক্যাজুয়াল (Casual)', 'অফিস (Office)'],
    fabricWidth: '৪৪ ইঞ্চি',
    estimatedFabric: '২.৪',
    garmentSize: 'M',
    measurements: {
      height: '165',
      weight: '59',
      bust: '88',
      waist: '74',
      hip: '96',
      back: '40'
    },
    bodyType: 'ঘড়ির মতো (Hourglass)',
    patternDetails: {
      seamAllowance: '১.৫ সেমি',
      dartType: 'রিল্যাক্সড কাট (Relaxed Silhouette)',
      pleatDepth: 'সেন্টার ব্যাক বক্স প্লিট',
      easeAmount: '৮ সেমি',
      hemAllowance: '২ সেমি',
      constructionType: 'ক্লাসিক শার্ট মেকিং'
    },
    garmentDetails: {
      lining: false,
      interfacing: true,
      constructionTechniques: 'কলার ও প্লাকেটে ইন্টারফেসিং, ফ্ল্যাট-ফেল্ড মজবুত সিম'
    },
    avatarConfig: {
      bodyType: 'Athletic',
      skinTone: '#dfb79e',
      hairColor: '#52525b',
      hairstyle: 'Bob',
      faceType: 'Oval'
    },
    suggestedNotesBn: 'রোল-আপ স্লিভ উইথ বাটন ট্যাব। কোমর ফিতার জন্য সাইডে দুটি থ্রেড লুপ।',
    tags: ['লিনেন', 'ক্যাজুয়াল', 'শার্টড্রেস', 'সামার'],
    highlight: 'দৈনন্দিন আরাম ও ক্লাসি মিনিমালিজম'
  }
];

export const DRESS_CATEGORIES = [
  { id: 'all', labelBn: 'সব পোশাক (All)', labelEn: 'All Styles' },
  { id: 'traditional', labelBn: 'ঐতিহ্যবাহী ও দেশি (Desi)', labelEn: 'Traditional & Desi' },
  { id: 'gown', labelBn: 'পার্টি ও বলগাউন (Gowns)', labelEn: 'Evening & Ballgowns' },
  { id: 'modern', labelBn: 'মডার্ন ও স্যুট (Modern)', labelEn: 'Modern & Formal' },
  { id: 'casual', labelBn: 'ক্যাজুয়াল ও সামার (Casual)', labelEn: 'Casual & Summer' },
  { id: 'bridal', labelBn: 'বিয়ে ও ব্রাইডাল (Bridal)', labelEn: 'Bridal Couture' }
];
