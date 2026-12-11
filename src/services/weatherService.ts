export type SeasonId =
  | 'summer'
  | 'monsoon'
  | 'autumn'
  | 'late-autumn'
  | 'winter'
  | 'spring';

export interface ClimateProfile {
  cityBn: string;
  cityEn: string;
  country?: string;
  latitude?: number;
  longitude?: number;
  temperatureC: number;
  humidity: number;
  windKmh: number;
  weatherCode: number;
  conditionBn: string;
  conditionEn: string;
  season: SeasonId;
  source: 'gps' | 'search' | 'preset' | 'manual';
  updatedAt: string;
}

export interface ColorSwatch {
  nameBn: string;
  nameEn: string;
  hex: string;
  reasonBn: string;
}

export interface SeasonDefinition {
  id: SeasonId;
  nameBn: string;
  nameEn: string;
  monthsBn: string;
  climateTagBn: string;
  defaultTempC: number;
  defaultHumidity: number;
  accentClass: string;
}

export interface WeatherOutfitRecommendation {
  seasonInfo: SeasonDefinition;
  comfortIndexBn: string;
  recommendedFabrics: string[];
  avoidFabricsBn: string[];
  recommendedStyles: string[];
  sleeveStyleBn: string;
  necklineBn: string;
  recommendedEaseCm: string;
  lining: boolean;
  interfacing: boolean;
  liningReasonBn: string;
  colorPalette: ColorSwatch[];
  tailoringNotesBn: string;
  careTipBn: string;
  aiPromptQuery: string;
}

export interface CityPreset {
  id: string;
  cityBn: string;
  cityEn: string;
  country: string;
  latitude: number;
  longitude: number;
  fallbackTempC: number;
  fallbackHumidity: number;
  fallbackConditionBn: string;
  fallbackWeatherCode: number;
}

export interface GeocodedCity {
  id: number;
  name: string;
  country: string;
  admin1?: string;
  latitude: number;
  longitude: number;
}

export const BENGAL_SEASONS: SeasonDefinition[] = [
  {
    id: 'summer',
    nameBn: 'গ্রীষ্মকাল (তীব্র গরম)',
    nameEn: 'Summer Heat',
    monthsBn: 'বৈশাখ – জ্যৈষ্ঠ (এপ্রিল–মে)',
    climateTagBn: 'উচ্চ তাপ ও রোদ',
    defaultTempC: 35,
    defaultHumidity: 62,
    accentClass: 'text-amber-400',
  },
  {
    id: 'monsoon',
    nameBn: 'বর্ষাকাল (বৃষ্টি ও আর্দ্র)',
    nameEn: 'Monsoon Rain',
    monthsBn: 'আষাঢ় – শ্রাবণ (জুন–জুলাই)',
    climateTagBn: 'বৃষ্টি ও ভ্যাপসা আর্দ্রতা',
    defaultTempC: 29,
    defaultHumidity: 88,
    accentClass: 'text-cyan-400',
  },
  {
    id: 'autumn',
    nameBn: 'শরৎকাল (রোদ-মেঘ ও উৎসব)',
    nameEn: 'Autumn Festive',
    monthsBn: 'ভাদ্র – আশ্বিন (আগস্ট–সেপ্টেম্বর)',
    climateTagBn: 'মাঝারি গরম ও উৎসবমুখর',
    defaultTempC: 30,
    defaultHumidity: 74,
    accentClass: 'text-sky-400',
  },
  {
    id: 'late-autumn',
    nameBn: 'হেমন্তকাল (হিমেল হাওয়া)',
    nameEn: 'Late Autumn',
    monthsBn: 'কার্তিক – অগ্রহায়ণ (অক্টোবর–নভেম্বর)',
    climateTagBn: 'আরামদায়ক ও হালকা ঠান্ডা',
    defaultTempC: 23,
    defaultHumidity: 64,
    accentClass: 'text-orange-400',
  },
  {
    id: 'winter',
    nameBn: 'শীতকাল (ঠান্ডা আবহাওয়া)',
    nameEn: 'Winter Chill',
    monthsBn: 'পৌষ – মাঘ (ডিসেম্বর–জানুয়ারি)',
    climateTagBn: 'শীতল বাতাস ও শুষ্কতা',
    defaultTempC: 14,
    defaultHumidity: 52,
    accentClass: 'text-indigo-400',
  },
  {
    id: 'spring',
    nameBn: 'বসন্তকাল (স্নিগ্ধ বাতাস)',
    nameEn: 'Spring Breeze',
    monthsBn: 'ফাল্গুন – চৈত্র (ফেব্রুয়ারি–মার্চ)',
    climateTagBn: 'মনোরম ও নাতিশীতোষ্ণ',
    defaultTempC: 26,
    defaultHumidity: 58,
    accentClass: 'text-emerald-400',
  },
];

export const CITY_PRESETS: CityPreset[] = [
  {
    id: 'dhaka',
    cityBn: 'ঢাকা',
    cityEn: 'Dhaka',
    country: 'Bangladesh',
    latitude: 23.8103,
    longitude: 90.4125,
    fallbackTempC: 32,
    fallbackHumidity: 72,
    fallbackConditionBn: 'উষ্ণ ও আংশিক আর্দ্র',
    fallbackWeatherCode: 2,
  },
  {
    id: 'chattogram',
    cityBn: 'চট্টগ্রাম',
    cityEn: 'Chattogram',
    country: 'Bangladesh',
    latitude: 22.3569,
    longitude: 91.7832,
    fallbackTempC: 30,
    fallbackHumidity: 80,
    fallbackConditionBn: 'উপকূলীয় আর্দ্র হাওয়া',
    fallbackWeatherCode: 3,
  },
  {
    id: 'sylhet',
    cityBn: 'সিলেট',
    cityEn: 'Sylhet',
    country: 'Bangladesh',
    latitude: 24.8949,
    longitude: 91.8687,
    fallbackTempC: 27,
    fallbackHumidity: 86,
    fallbackConditionBn: 'হালকা বৃষ্টি ও আর্দ্রতা',
    fallbackWeatherCode: 61,
  },
  {
    id: 'rajshahi',
    cityBn: 'রাজশাহী',
    cityEn: 'Rajshahi',
    country: 'Bangladesh',
    latitude: 24.3745,
    longitude: 88.6042,
    fallbackTempC: 36,
    fallbackHumidity: 52,
    fallbackConditionBn: 'শুষ্ক ও তীব্র রোদ',
    fallbackWeatherCode: 0,
  },
  {
    id: 'coxsbazar',
    cityBn: 'কক্সবাজার',
    cityEn: "Cox's Bazar",
    country: 'Bangladesh',
    latitude: 21.4272,
    longitude: 92.0058,
    fallbackTempC: 29,
    fallbackHumidity: 78,
    fallbackConditionBn: 'সমুদ্রসৈকতের ঝিরিঝিরি বাতাস',
    fallbackWeatherCode: 1,
  },
  {
    id: 'khulna',
    cityBn: 'খুলনা',
    cityEn: 'Khulna',
    country: 'Bangladesh',
    latitude: 22.8456,
    longitude: 89.5403,
    fallbackTempC: 31,
    fallbackHumidity: 76,
    fallbackConditionBn: 'গুমোট গরম',
    fallbackWeatherCode: 2,
  },
  {
    id: 'london',
    cityBn: 'লন্ডন',
    cityEn: 'London',
    country: 'United Kingdom',
    latitude: 51.5072,
    longitude: -0.1276,
    fallbackTempC: 11,
    fallbackHumidity: 74,
    fallbackConditionBn: 'শীতল ও মেঘাচ্ছন্ন',
    fallbackWeatherCode: 3,
  },
  {
    id: 'dubai',
    cityBn: 'দুবাই',
    cityEn: 'Dubai',
    country: 'UAE',
    latitude: 25.2048,
    longitude: 55.2708,
    fallbackTempC: 37,
    fallbackHumidity: 44,
    fallbackConditionBn: 'উষ্ণ শুষ্ক আবহাওয়া',
    fallbackWeatherCode: 0,
  },
];

export function decodeWeatherCode(code: number): { conditionBn: string; conditionEn: string; isRainy: boolean } {
  if (code === 0) return { conditionBn: 'পরিষ্কার রোদেলা আকাশ', conditionEn: 'Clear Sky', isRainy: false };
  if (code <= 3) return { conditionBn: 'হালকা মেঘ ও রোদ', conditionEn: 'Partly Cloudy', isRainy: false };
  if (code === 45 || code === 48) return { conditionBn: 'কুয়াশাচ্ছন্ন আবহাওয়া', conditionEn: 'Foggy / Misty', isRainy: false };
  if (code >= 51 && code <= 57) return { conditionBn: 'গুঁড়ি গুঁড়ি বৃষ্টি', conditionEn: 'Drizzle', isRainy: true };
  if (code >= 61 && code <= 67) return { conditionBn: 'মাঝারি থেকে ভারী বৃষ্টি', conditionEn: 'Rain', isRainy: true };
  if (code >= 71 && code <= 77) return { conditionBn: 'তুষারপাত ও তীব্র শীত', conditionEn: 'Snowfall', isRainy: false };
  if (code >= 80 && code <= 82) return { conditionBn: 'বর্ষার ঝোড়ো বৃষ্টি', conditionEn: 'Rain Showers', isRainy: true };
  if (code >= 95) return { conditionBn: 'বজ্রসহ বৃষ্টি', conditionEn: 'Thunderstorm', isRainy: true };
  return { conditionBn: 'স্বাভাবিক আবহাওয়া', conditionEn: 'Fair Weather', isRainy: false };
}

export function determineSeasonFromClimate(
  temperatureC: number,
  humidity: number,
  weatherCode: number
): SeasonId {
  const { isRainy } = decodeWeatherCode(weatherCode);

  if (temperatureC <= 18) return 'winter';
  if (isRainy || (humidity >= 82 && temperatureC >= 24)) return 'monsoon';
  if (temperatureC >= 32) return 'summer';
  if (temperatureC >= 28 && humidity >= 68) return 'autumn';
  if (temperatureC >= 19 && temperatureC <= 23) return 'late-autumn';
  return 'spring';
}

export function getWeatherOutfitRecommendation(climate: ClimateProfile): WeatherOutfitRecommendation {
  const seasonInfo =
    BENGAL_SEASONS.find((s) => s.id === climate.season) || BENGAL_SEASONS[0];

  const isVeryHot = climate.temperatureC >= 33;
  const isVeryHumid = climate.humidity >= 78;

  switch (climate.season) {
    case 'summer':
      return {
        seasonInfo,
        comfortIndexBn: isVeryHot
          ? `তীব্র গরম (${climate.temperatureC}°C) — সর্বোচ্চ বাতাস চলাচল ও ঘাম শোষণকারী কাটিং প্রয়োজন`
          : `উষ্ণ আবহাওয়া (${climate.temperatureC}°C) — হালকা ও আরামদায়ক সুতি বা লিনেন শ্রেষ্ঠ`,
        recommendedFabrics: ['সুতি (Cotton)', 'লিনেন (Linen)'],
        avoidFabricsBn: ['ভেলভেট (Velvet)', 'ভারী সিন্থেটিক পলিয়েস্টার'],
        recommendedStyles: ['A-line', 'কামিজ (Kameez)', 'Shift'],
        sleeveStyleBn: 'হাফ হাতা, ক্যাপ স্লিভ বা স্লিভলেস (বাতাস চলাচল উপযোগী ঢিলে আর্মহোল)',
        necklineBn: 'চওড়া বোট নেক, পান গলা বা খোলা গোল গলা',
        recommendedEaseCm: isVeryHot ? '৭ সেমি' : '৬ সেমি',
        lining: false,
        interfacing: false,
        liningReasonBn:
          'গরমে ডাবল লেয়ার বা ভারী ইন্টারফেসিং ঘাম আটকে অস্বস্তি তৈরি করে; এক স্তরের সুতি বা মলমল কাটিং রাখুন।',
        colorPalette: [
          { nameBn: 'আইভরি সাদা', nameEn: 'Ivory White', hex: '#f8fafc', reasonBn: 'রোদ প্রতিফলিত করে শরীর ঠান্ডা রাখে' },
          { nameBn: 'মিন্ট প্যাস্টেল', nameEn: 'Mint Sage', hex: '#a7f3d0', reasonBn: 'গ্রীষ্মে চোখের আরাম ও স্নিগ্ধ ভাব আনে' },
          { nameBn: 'পাউডার স্কাই', nameEn: 'Powder Blue', hex: '#bae6fd', reasonBn: 'দিনের আলোতে উজ্জ্বল ও শীতল দেখায়' },
          { nameBn: 'লেমন ক্রিম', nameEn: 'Soft Cream', hex: '#fef3c7', reasonBn: 'তাপ শোষণ কম করে হালকা লুক দেয়' },
        ],
        tailoringNotesBn: `আবহাওয়া পরামর্শ (${climate.cityBn} · ${climate.temperatureC}°C, আর্দ্রতা ${climate.humidity}%): সুতি/লিনেন কাপড় কাটার আগে প্রি-শ্রিঙ্ক (ভিজিয়ে শুকানো) করুন। আর্মহোলে বাড়তি ১.৫ সেমি ইজ ও লুজ এ-লাইন কাটিং রাখুন। হাতা: হাফ বা ক্যাপ স্লিভ।`,
        careTipBn: 'গ্রীষ্মে কাপড় কাটার আগে অবশ্যই ৩০ মিনিট পানিতে ভিজিয়ে আয়রন করে নিন, নতুবা ধোয়ার পর ১ ইঞ্চি পর্যন্ত ছোট হতে পারে।',
        aiPromptQuery: `আমার গ্রাহকের এলাকায় (${climate.cityBn}) এখন ${climate.temperatureC}°C তাপমাত্রা এবং ${climate.humidity}% আর্দ্রতা (গ্রীষ্মকাল)। সুতি বা লিনেন কাপড়ে ঢিলেঢালা A-line কামিজ কাটিং, চওড়া গলা ও হাফ হাতার আরামদায়ক ড্রাফটিং সূত্র দাও।`,
      };

    case 'monsoon':
      return {
        seasonInfo,
        comfortIndexBn: isVeryHumid
          ? `উচ্চ আর্দ্রতা (${climate.humidity}%) ও বৃষ্টির ঝুঁকি — দ্রুত শুকানো ও কাদা-মুক্ত দৈর্ঘ্য জরুরি`
          : `বর্ষার স্যাঁতসেঁতে আবহাওয়া (${climate.temperatureC}°C) — হালকা সিন্থেটিক বা জর্জেট সবচেয়ে নিরাপদ`,
        recommendedFabrics: ['জর্জেট (Georgette)', 'শিফন (Chiffon)'],
        avoidFabricsBn: ['ভারী সুতি (ভেজালে শুকায় না)', 'ভেলভেট (Velvet)'],
        recommendedStyles: ['Midi', 'কামিজ (Kameez)', 'Wrap'],
        sleeveStyleBn: 'থ্রি-কোয়ার্টার রোল-আপ হাতা বা ফ্লোয়ি বেল স্লিভ',
        necklineBn: 'মাঝারি স্কয়ার বা ভি-নেক (ভেতরে স্যাঁতসেঁতে না হওয়ার জন্য)',
        recommendedEaseCm: '৬ সেমি',
        lining: false,
        interfacing: false,
        liningReasonBn:
          'বর্ষায় ভারী লাইনিং ভিজলে শুকাতে দেরি হয়; প্রয়োজনে শুধু বডিসে দ্রুত শুকানো পাতলা জর্জেট/পলিস্টার লাইনিং দিন।',
        colorPalette: [
          { nameBn: 'ময়ূর টিল', nameEn: 'Peacock Teal', hex: '#0d9488', reasonBn: 'বর্ষার আকাশের সাথে মানানসই ও দাগ কম বোঝা যায়' },
          { nameBn: 'অলিভ গ্রিন', nameEn: 'Forest Olive', hex: '#4d7c0f', reasonBn: 'বৃষ্টির দিনে প্রাণবন্ত ও কাদা-নিরাপদ টোন' },
          { nameBn: 'প্লাম বেরি', nameEn: 'Deep Berry', hex: '#9d174d', reasonBn: 'স্যাঁতসেঁতে আবহাওয়ায় উজ্জ্বল কন্ট্রাস্ট দেয়' },
          { nameBn: 'স্লেট ব্লু', nameEn: 'Slate Blue', hex: '#334155', reasonBn: 'ভেজা অবস্থায় স্বচ্ছ দেখায় না' },
        ],
        tailoringNotesBn: `বর্ষাকালীন কাটিং পরামর্শ (${climate.cityBn} · ${climate.temperatureC}°C, আর্দ্রতা ${climate.humidity}%): মেঝে ছোঁয়া লম্বা ঝুলের বদলে গোড়ালির ২-৩ ইঞ্চি উপরে মিডি বা কামিজ ঝুল রাখুন। দ্রুত শুকানো জর্জেট ও থ্রি-কোয়ার্টার হাতা উপযোগী।`,
        careTipBn: 'জর্জেট ও শিফন কাটার সময় কাপড় পিছলে যাওয়া রোধে প্যাটার্ন পেপারের নিচে পাতলা টিস্যু বা সুতির চাদর বিছিয়ে পিন করুন।',
        aiPromptQuery: `${climate.cityBn}-এ এখন বর্ষাকাল (${climate.temperatureC}°C, আর্দ্রতা ${climate.humidity}%)। দ্রুত শুকায় এমন জর্জেট/শিফন দিয়ে কাদা এড়ানোর উপযোগী মিডি-লেন্থ কামিজ ও থ্রি-কোয়ার্টার হাতার কাটিং টিপস দাও।`,
      };

    case 'autumn':
      return {
        seasonInfo,
        comfortIndexBn: `শরতের রোদ-বৃষ্টি ও উৎসব (${climate.temperatureC}°C) — হালকা শ্বাসপ্রশ্বাসযোগ্য উৎসবমুখর কাপড় আদর্শ`,
        recommendedFabrics: ['সিল্ক (Silk)', 'সুতি (Cotton)'],
        avoidFabricsBn: ['ভারী পশম বা ভেলভেট'],
        recommendedStyles: ['কামিজ (Kameez)', 'A-line', 'Midi'],
        sleeveStyleBn: 'থ্রি-কোয়ার্টার হাতা বা হালকা পাফ-স্লিভ',
        necklineBn: 'সুইটহার্ট নেক বা কলারবিহীন বোট নেক পাইপিংসহ',
        recommendedEaseCm: '৫.৫ সেমি',
        lining: true,
        interfacing: false,
        liningReasonBn:
          'সিল্ক বা সূক্ষ্ম সুতির নিচে পাতলা সুতি মলমল লাইনিং দিলে শরতের দুপুরেও ঘাম কম হবে ও ড্র্যাপ সুন্দর থাকবে।',
        colorPalette: [
          { nameBn: 'কাশফুল সাদা', nameEn: 'Kans Ivory', hex: '#f1f5f9', reasonBn: 'শরতের ঐতিহ্যবাহী ও স্নিগ্ধ উৎসবের রং' },
          { nameBn: 'শরৎ আকাশী', nameEn: 'Azure Sky', hex: '#38bdf8', reasonBn: 'স্বচ্ছ নীল আকাশের সাথে দারুণ মানায়' },
          { nameBn: 'শ্যাম্পেন গোল্ড', nameEn: 'Champagne Gold', hex: '#eab308', reasonBn: 'সান্ধ্যকালীন দাওয়াত ও পূজা-উৎসবের জন্য' },
          { nameBn: 'কোরাল ব্লাশ', nameEn: 'Soft Coral', hex: '#fb7185', reasonBn: 'মুখের উজ্জ্বলতা বাড়ায় ও ফেস্টিভ লুক দেয়' },
        ],
        tailoringNotesBn: `শরৎকালীন কাটিং (${climate.cityBn} · ${climate.temperatureC}°C): দিনের গরমের জন্য সুতি মলমল লাইনিংসহ হালকা সিল্ক বা প্রিন্টেড সুতি নিন। গলায় ও থ্রি-কোয়ার্টার হাতায় কনট্রাস্ট পাইপিং দিলে উৎসবের লুক ফুটে উঠবে।`,
        careTipBn: 'সিল্ক ও সুতি ব্লেন্ডে সেলাইয়ের টেনশন মিডিয়াম রাখুন এবং নরম সুই (Size 11/75) ব্যবহার করুন।',
        aiPromptQuery: `${climate.cityBn}-এর শরৎ আবহাওয়ায় (${climate.temperatureC}°C, আর্দ্রতা ${climate.humidity}%) উৎসব ও দিনের ব্যবহারের জন্য সুতি-সিল্ক কামিজ, মলমল লাইনিং ও থ্রি-কোয়ার্টার হাতার নিখুঁত মেজারমেন্ট পরামর্শ দাও।`,
      };

    case 'late-autumn':
      return {
        seasonInfo,
        comfortIndexBn: `হেমন্তের মিষ্টি হিমেল আবহাওয়া (${climate.temperatureC}°C) — মাঝারি পুরুত্ব ও স্ট্রাকচার্ড ফিটিং উপযোগী`,
        recommendedFabrics: ['সিল্ক (Silk)', 'লিনেন (Linen)'],
        avoidFabricsBn: ['অতিরিক্ত পাতলা ও খোলামেলা জাল'],
        recommendedStyles: ['Wrap', 'Sheath', 'কামিজ (Kameez)'],
        sleeveStyleBn: 'ব্রেসলেট স্লিভ (কবজির সামান্য উপরে) বা ফুল হাতা',
        necklineBn: 'চায়নিজ কলার বা কি-হোল নেকলাইন',
        recommendedEaseCm: '৫ সেমি',
        lining: true,
        interfacing: true,
        liningReasonBn:
          'কলার ও কাফ স্ট্রাকচার ধরে রাখতে হালকা ইন্টারফেসিং এবং সান্ধ্য শীতল বাতাস থেকে সুরক্ষায় সম্পূর্ণ লাইনিং আদর্শ।',
        colorPalette: [
          { nameBn: 'টেরাকোটা অ্যাম্বার', nameEn: 'Terracotta Amber', hex: '#d97706', reasonBn: 'হেমন্তের নবান্ন ও প্রকৃতির উষ্ণ রং' },
          { nameBn: 'পান্না সবুজ', nameEn: 'Deep Emerald', hex: '#059669', reasonBn: 'সন্ধ্যার আয়োজনে আভিজাত্য আনে' },
          { nameBn: 'ওয়ার্ম ব্রোঞ্জ', nameEn: 'Warm Bronze', hex: '#92400e', reasonBn: 'সিল্ক ও লিনেনে চমৎকার গভীরতা তৈরি করে' },
          { nameBn: 'ওটমিল ক্রিম', nameEn: 'Oatmeal Cream', hex: '#e7e5e4', reasonBn: 'ফরমাল ও অফিসিয়াল লুকের জন্য মার্জিত' },
        ],
        tailoringNotesBn: `হেমন্তকালীন কাটিং (${climate.cityBn} · ${climate.temperatureC}°C): সন্ধ্যায় হালকা ঠান্ডা পড়ে বলে ফুল বা ব্রেসলেট হাতা, চায়নিজ কলার ও পূর্ণাঙ্গ লাইনিং-ইন্টারফেসিং সহ স্ট্রাকচার্ড ফিটিং বেছে নিন।`,
        careTipBn: 'কলারের বকরম বা ফিউজিং ইন্টারফেসিং লাগানোর সময় মিডিয়াম স্টিম ব্যবহার করলে কুঁচকে যাবে না।',
        aiPromptQuery: `${climate.cityBn}-এর হেমন্তকালীন আবহাওয়ায় (${climate.temperatureC}°C) চায়নিজ কলার ও ফুল হাতার সিল্ক/লিনেন ড্রেস বা কামিজ তৈরির জন্য লাইনিং ও ইন্টারফেসিংসহ কাটিং ফর্মুলা দাও।`,
      };

    case 'winter':
      return {
        seasonInfo,
        comfortIndexBn: `শীতল আবহাওয়া (${climate.temperatureC}°C) — তাপ ধরে রাখা ভারী কাপড় ও লেয়ারিং-বান্ধব কাটিং প্রয়োজন`,
        recommendedFabrics: ['ভেলভেট (Velvet)', 'সিল্ক (Silk)'],
        avoidFabricsBn: ['পাতলা শিফন (উইন্ডপ্রুফ নয়)', 'স্লিভলেস লিনেন'],
        recommendedStyles: ['Ballgown', 'Maxi', 'কামিজ (Kameez)'],
        sleeveStyleBn: 'ফুল স্লিভ কাফসহ বা কোট-কলার লেয়ার্ড হাতা',
        necklineBn: 'হাই-নেক, টার্টল নেক বা বন্ধ গলা কলার',
        recommendedEaseCm: '৭ সেমি',
        lining: true,
        interfacing: true,
        liningReasonBn:
          'শীতের পোশাকে ভেতরে অতিরিক্ত ইননার/সয়েটার পরার জন্য ৭ সেমি ইজ এবং বাতাস আটকানোর জন্য সাটিন বা ফ্ল্যানেল লাইনিং ও কলার ইন্টারফেসিং আবশ্যক।',
        colorPalette: [
          { nameBn: 'রয়েল বার্গেন্ডি', nameEn: 'Wine Burgundy', hex: '#881337', reasonBn: 'রোদের তাপ ধরে রাখে ও শীতের পার্টির রাজকীয় রং' },
          { nameBn: 'পান্না ভেলভেট', nameEn: 'Emerald Velvet', hex: '#065f46', reasonBn: 'ভারী ভেলভেট ও শীতের আলোতে গভীর উজ্জ্বলতা দেয়' },
          { nameBn: 'মিডনাইট নেভি', nameEn: 'Midnight Navy', hex: '#1e3a8a', reasonBn: 'ফরমাল ও শীতকালীন লেয়ারিংয়ের জন্য ক্লাসিক' },
          { nameBn: 'অ্যান্টিক গোল্ড', nameEn: 'Antique Gold', hex: '#ca8a04', reasonBn: 'বিয়ে ও শীতের রাতের দাওয়াতে উষ্ণতা আনে' },
        ],
        tailoringNotesBn: `শীতকালীন কাটিং (${climate.cityBn} · ${climate.temperatureC}°C): ভেতরে থার্মাল বা কার্ডিগান পরার সুবিধার্থে আর্মহোল ও চেস্টে বাড়তি ৭ সেমি ইজ দিন। ফুল হাতা, হাই-নেক কলার ও পূর্ণাঙ্গ লাইনিং ব্যবহার করুন। ভেলভেট সবসময় একই দিকে (Nap direction) রেখে কাটুন।`,
        careTipBn: 'ভেলভেট কাটার সময় সব প্যাটার্ন পিস একই দিক বরাবর (Single Nap Direction) রাখুন, নতুবা কাপড়ের রঙের শেড দুই রকম দেখাবে।',
        aiPromptQuery: `${climate.cityBn}-এর শীতকালে (${climate.temperatureC}°C) ভেলভেট বা ভারী সিল্ক দিয়ে ফুল-স্লিভ, হাই-নেক এবং ভেতরে ইননার পরার উপযোগী ইজ অ্যালাউন্সসহ প্রফেশনাল কাটিং গাইড দাও।`,
      };

    case 'spring':
    default:
      return {
        seasonInfo,
        comfortIndexBn: `বসন্তের স্নিগ্ধ ও মনোরম আবহাওয়া (${climate.temperatureC}°C) — ফ্লোয়ি সিলুয়েট ও প্রাণবন্ত ফ্যাব্রিক শ্রেষ্ঠ`,
        recommendedFabrics: ['শিফন (Chiffon)', 'সুতি (Cotton)', 'সিল্ক (Silk)'],
        avoidFabricsBn: ['অতিরিক্ত মোটা বা ভারী উলেন'],
        recommendedStyles: ['Empire', 'A-line', 'Wrap'],
        sleeveStyleBn: 'ফ্লাটার স্লিভ, বেল হাতা বা থ্রি-কোয়ার্টার হাতা',
        necklineBn: 'র‍্যাপ ভি-নেক, সুইটহার্ট বা রাউন্ড নেকলাইন',
        recommendedEaseCm: '৫.৫ সেমি',
        lining: true,
        interfacing: false,
        liningReasonBn:
          'বসন্তের বাতাসে শিফন ও পাতলা সিল্কের স্বচ্ছতা ঢাকতে ও ফ্লো বজায় রাখতে হালকা জর্জেট বা নরম সুতির লাইনিং দারুণ মানায়।',
        colorPalette: [
          { nameBn: 'বাসন্তী হলুদ', nameEn: 'Marigold Gold', hex: '#f59e0b', reasonBn: 'বসন্তের ঐতিহ্যবাহী ও প্রাণবন্ত রঙ' },
          { nameBn: 'রোজ ব্লসম', nameEn: 'Rose Blossom', hex: '#f43f5e', reasonBn: 'ফ্লোরাল ও বসন্ত উৎসবের রোমান্টিক শেড' },
          { nameBn: 'স্প্রিং সেজ', nameEn: 'Spring Sage', hex: '#10b981', reasonBn: 'নতুন পাতার সতেজ ও প্রশান্ত আমেজ আনে' },
          { nameBn: 'সফট ল্যাভেন্ডার', nameEn: 'Soft Lavender', hex: '#a78bfa', reasonBn: 'দিন ও সন্ধ্যার উভয় সময়েই আধুনিক লুক দেয়' },
        ],
        tailoringNotesBn: `বসন্তকালীন কাটিং (${climate.cityBn} · ${climate.temperatureC}°C): বাতাসে চমৎকার ঢেউ তোলার জন্য এ-লাইন বা এম্পায়ার ওয়েস্ট এবং বেল/ফ্লাটার হাতা ব্যবহার করুন। হালকা সুতি বা শিফন লাইনিং ফিটিংকে আরও নিখুঁত করবে।`,
        careTipBn: 'ফ্লাটার বা বেল হাতার হেম ফিনিশিংয়ে সাধারণ ভাঁজের বদলে পিকো (Rolled Hem) করলে বসন্তের ফ্লো আরও সুন্দর হয়।',
        aiPromptQuery: `${climate.cityBn}-এ এখন বসন্তকাল (${climate.temperatureC}°C, আর্দ্রতা ${climate.humidity}%)। শিফন বা সুতি দিয়ে ফ্লোয়ি এ-লাইন ড্রেস ও বেল হাতার প্যাটার্ন ড্রাফটিং এবং পিকো ফিনিশিং পরামর্শ দাও।`,
      };
  }
}

export async function fetchWeatherForCoords(
  latitude: number,
  longitude: number,
  explicitCityBn?: string,
  explicitCityEn?: string,
  source: ClimateProfile['source'] = 'gps'
): Promise<ClimateProfile> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 7000);

  try {
    const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${latitude.toFixed(
      4
    )}&longitude=${longitude.toFixed(
      4
    )}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&timezone=auto`;

    const weatherRes = await fetch(weatherUrl, { signal: controller.signal });
    if (!weatherRes.ok) {
      throw new Error(`Weather API error: ${weatherRes.status}`);
    }
    const weatherJson = await weatherRes.json();
    const current = weatherJson.current || {};

    const temperatureC = Math.round(
      typeof current.temperature_2m === 'number' ? current.temperature_2m : 30
    );
    const humidity = Math.round(
      typeof current.relative_humidity_2m === 'number' ? current.relative_humidity_2m : 70
    );
    const windKmh = Math.round(
      typeof current.wind_speed_10m === 'number' ? current.wind_speed_10m : 10
    );
    const weatherCode =
      typeof current.weather_code === 'number' ? current.weather_code : 1;

    let cityEn = explicitCityEn || '';
    let cityBn = explicitCityBn || '';
    let country = '';

    if (!cityEn) {
      try {
        const geoRes = await fetch(
          `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${latitude}&longitude=${longitude}&localityLanguage=en`,
          { signal: controller.signal }
        );
        if (geoRes.ok) {
          const geoData = await geoRes.json();
          cityEn =
            geoData.city ||
            geoData.locality ||
            geoData.principalSubdivision ||
            'Your Location';
          country = geoData.countryName || '';
          const matchedPreset = CITY_PRESETS.find(
            (p) => p.cityEn.toLowerCase() === cityEn.toLowerCase()
          );
          cityBn = matchedPreset ? matchedPreset.cityBn : cityEn;
        }
      } catch {
        cityEn = 'Detected Location';
        cityBn = 'বর্তমান অবস্থান';
      }
    }

    if (!cityBn) cityBn = cityEn || 'বর্তমান অবস্থান';

    const decoded = decodeWeatherCode(weatherCode);
    const season = determineSeasonFromClimate(temperatureC, humidity, weatherCode);

    return {
      cityBn,
      cityEn: cityEn || cityBn,
      country,
      latitude,
      longitude,
      temperatureC,
      humidity,
      windKmh,
      weatherCode,
      conditionBn: decoded.conditionBn,
      conditionEn: decoded.conditionEn,
      season,
      source,
      updatedAt: new Date().toISOString(),
    };
  } finally {
    clearTimeout(timeoutId);
  }
}

export async function searchCities(query: string): Promise<GeocodedCity[]> {
  const trimmed = query.trim();
  if (trimmed.length < 2) return [];

  // Match Bengali city presets first so Bengali queries work effortlessly
  const localMatches: GeocodedCity[] = CITY_PRESETS.filter(
    (p) =>
      p.cityBn.includes(trimmed) ||
      p.cityEn.toLowerCase().includes(trimmed.toLowerCase())
  ).map((p, idx) => ({
    id: 900000 + idx,
    name: p.cityEn,
    country: p.country,
    admin1: p.cityBn,
    latitude: p.latitude,
    longitude: p.longitude,
  }));

  try {
    const res = await fetch(
      `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
        trimmed
      )}&count=6&language=en&format=json`
    );
    if (!res.ok) return localMatches;
    const data = await res.json();
    const apiResults: GeocodedCity[] = (data.results || []).map((r: any) => ({
      id: r.id,
      name: r.name,
      country: r.country || '',
      admin1: r.admin1,
      latitude: r.latitude,
      longitude: r.longitude,
    }));

    const seen = new Set(localMatches.map((m) => m.name.toLowerCase()));
    const combined = [...localMatches];
    for (const item of apiResults) {
      if (!seen.has(item.name.toLowerCase())) {
        seen.add(item.name.toLowerCase());
        combined.push(item);
      }
    }
    return combined.slice(0, 6);
  } catch {
    return localMatches;
  }
}

export function createPresetClimate(preset: CityPreset): ClimateProfile {
  const decoded = decodeWeatherCode(preset.fallbackWeatherCode);
  return {
    cityBn: preset.cityBn,
    cityEn: preset.cityEn,
    country: preset.country,
    latitude: preset.latitude,
    longitude: preset.longitude,
    temperatureC: preset.fallbackTempC,
    humidity: preset.fallbackHumidity,
    windKmh: 12,
    weatherCode: preset.fallbackWeatherCode,
    conditionBn: preset.fallbackConditionBn,
    conditionEn: decoded.conditionEn,
    season: determineSeasonFromClimate(
      preset.fallbackTempC,
      preset.fallbackHumidity,
      preset.fallbackWeatherCode
    ),
    source: 'preset',
    updatedAt: new Date().toISOString(),
  };
}

export function getDefaultClimate(): ClimateProfile {
  return createPresetClimate(CITY_PRESETS[0]); // Dhaka default
}
