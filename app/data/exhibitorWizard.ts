import type { LocalText } from '../lib/locale';

/** Every answer, with its entry id in the Google Form "HEI 2027 - Register Exhibitor". */
export const FORM_ENTRIES = {
  businessCategory: 'entry.1121494782',
  marketSector: 'entry.1447272646',
  companyName: 'entry.1018913174',
  country: 'entry.618243088',
  companyAddress: 'entry.576994629',
  salutation: 'entry.1616126882',
  fullName: 'entry.1791207854',
  jobTitle: 'entry.1374602454',
  email: 'entry.798505508',
  countryCode: 'entry.98501165',
  mobileNumber: 'entry.1478653272',
} as const;

export type Field = keyof typeof FORM_ENTRIES;
export type Answers = Record<Field, string>;

export const FIELDS = Object.keys(FORM_ENTRIES) as Field[];

/** Used by both the wizard and the API. */
export function isValid(field: Field, value: string): boolean {
  const text = value.trim();
  if (!text || text.length > (field === 'companyAddress' ? 500 : 200)) return false;
  if (field === 'email') return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text);
  if (field === 'countryCode') return /^\+\d{1,4}$/.test(text);
  if (field === 'mobileNumber') return /^[\d\s()-]+$/.test(text) && /^\d{6,15}$/.test(text.replace(/\D/g, ''));
  return true;
}

export interface Option {
  /** Sent to the sheet as is, so the sheet stays in one language. */
  value: string;
  label: LocalText;
  icon?: string;
}

export interface Input {
  field: Field;
  label: LocalText;
  error: LocalText;
  placeholder?: string;
  type?: 'text' | 'email' | 'tel' | 'textarea';
  autoComplete?: string;
}

/** Titles may use {company} and {name}; *stars* mark the highlighted part. */
export interface Step {
  id: string;
  title: LocalText;
  hint?: LocalText;
  /** Tap one to answer. */
  choice?: { field: Field; options: Option[]; other: LocalText; suggestions?: string[]; compact?: boolean };
  inputs?: Input[];
}

const same = (text: string): LocalText => ({ en: text, id: text });
const plain = (value: string): Option => ({ value, label: same(value) });

/** Dialling codes by country; the keys double as suggestions for the country question. */
export const DIAL_CODES: Record<string, string> = {
  Azerbaijan: '+994', Bangladesh: '+880', Egypt: '+20', Indonesia: '+62', Iran: '+98', Malaysia: '+60',
  Nigeria: '+234', Pakistan: '+92', Türkiye: '+90',
  Argentina: '+54', Australia: '+61', Austria: '+43', Bahrain: '+973', Belgium: '+32', Brazil: '+55',
  'Brunei Darussalam': '+673', Canada: '+1', Chile: '+56', China: '+86', Colombia: '+57', Denmark: '+45',
  Finland: '+358', France: '+33', Germany: '+49', India: '+91', Italy: '+39', Japan: '+81', Jordan: '+962',
  Kuwait: '+965', Lebanon: '+961', Mexico: '+52', Morocco: '+212', Netherlands: '+31', 'New Zealand': '+64',
  Norway: '+47', Oman: '+968', Philippines: '+63', Poland: '+48', Qatar: '+974', Russia: '+7',
  'Saudi Arabia': '+966', Singapore: '+65', 'South Africa': '+27', 'South Korea': '+82', Spain: '+34',
  Sweden: '+46', Switzerland: '+41', Thailand: '+66', 'United Arab Emirates': '+971', 'United Kingdom': '+44',
  'United States': '+1', Uzbekistan: '+998', Vietnam: '+84',
};

export const SALUTATIONS: Option[] = [
  { value: 'Mr.', label: { en: 'Mr.', id: 'Bapak' } },
  { value: 'Mrs.', label: { en: 'Mrs.', id: 'Ibu' } },
  { value: 'Ms.', label: { en: 'Ms.', id: 'Saudari' } },
  { value: 'Dr.', label: { en: 'Dr.', id: 'Dr.' } },
];

export const STEPS: Step[] = [
  {
    id: 'category',
    title: { en: 'What does *your business do?*', id: 'Bisnis Anda *bergerak di bidang apa?*' },
    hint: { en: 'Pick the closest match.', id: 'Pilih yang paling mendekati.' },
    choice: {
      field: 'businessCategory',
      other: { en: 'Tell us your field', id: 'Sebutkan bidang Anda' },
      options: [
        { value: 'Food & Beverage', label: { en: 'Food & Beverage', id: 'Makanan & Minuman' }, icon: 'food' },
        { value: 'Cosmetics', label: { en: 'Cosmetics', id: 'Kosmetik' }, icon: 'cosmetics' },
        { value: 'Fashion', label: { en: 'Fashion', id: 'Fesyen' }, icon: 'fashion' },
        { value: 'Pharmaceutical', label: { en: 'Pharma', id: 'Farmasi' }, icon: 'pharma' },
        { value: 'Tourism & Hospitality', label: { en: 'Tourism & Hospitality', id: 'Pariwisata & Perhotelan' }, icon: 'tourism' },
        { value: 'Finance', label: { en: 'Finance', id: 'Keuangan' }, icon: 'finance' },
        { value: 'Logistics & Supply Chain', label: { en: 'Logistics & Supply Chain', id: 'Logistik & Rantai Pasok' }, icon: 'logistics' },
        { value: 'Technology', label: { en: 'Technology', id: 'Teknologi' }, icon: 'technology' },
        { value: 'Agriculture & Agribusiness', label: { en: 'Agriculture', id: 'Pertanian & Agribisnis' }, icon: 'agriculture' },
        { value: 'Retail', label: { en: 'Retail', id: 'Ritel' }, icon: 'retail' },
      ],
    },
  },
  {
    id: 'market',
    title: { en: 'Who do you want *to sell to?*', id: 'Siapa *target pasar Anda?*' },
    choice: {
      field: 'marketSector',
      other: { en: 'Tell us your market', id: 'Sebutkan target pasar Anda' },
      options: [
        { value: 'B2B', label: { en: 'Other businesses (B2B)', id: 'Bisnis lain (B2B)' }, icon: 'b2b' },
        { value: 'B2C', label: { en: 'Consumers (B2C)', id: 'Konsumen langsung (B2C)' }, icon: 'b2c' },
        { value: 'B2B2C', label: { en: 'Both (B2B2C)', id: 'Keduanya (B2B2C)' }, icon: 'both' },
        { value: 'Government', label: { en: 'Government', id: 'Pemerintah' }, icon: 'government' },
      ],
    },
  },
  {
    id: 'company',
    title: { en: "What is *your company's name?*", id: 'Apa nama *perusahaan Anda?*' },
    inputs: [
      {
        field: 'companyName',
        label: { en: 'Company name', id: 'Nama perusahaan' },
        error: { en: 'Please enter your company name.', id: 'Mohon isi nama perusahaan.' },
        autoComplete: 'organization',
      },
    ],
  },
  {
    id: 'country',
    title: { en: 'Where is *{company}* based?', id: 'Di negara mana *{company}* berada?' },
    choice: {
      field: 'country',
      other: { en: 'Type your country', id: 'Ketik negara Anda' },
      suggestions: Object.keys(DIAL_CODES).sort(),
      compact: true,
      options: [
        { value: 'Indonesia', label: same('Indonesia') },
        { value: 'Malaysia', label: same('Malaysia') },
        { value: 'Türkiye', label: { en: 'Türkiye', id: 'Turki' } },
        { value: 'Pakistan', label: same('Pakistan') },
        { value: 'Bangladesh', label: same('Bangladesh') },
        { value: 'Egypt', label: { en: 'Egypt', id: 'Mesir' } },
        { value: 'Iran', label: same('Iran') },
        { value: 'Nigeria', label: same('Nigeria') },
        { value: 'Azerbaijan', label: same('Azerbaijan') },
      ],
    },
  },
  {
    id: 'address',
    title: { en: 'What is the address of *{company}?*', id: 'Di mana alamat *{company}?*' },
    inputs: [
      {
        field: 'companyAddress',
        label: { en: 'Company address', id: 'Alamat perusahaan' },
        error: { en: 'Please enter the address, up to 500 characters.', id: 'Mohon isi alamat, maksimal 500 karakter.' },
        type: 'textarea',
        autoComplete: 'street-address',
      },
    ],
  },
  {
    id: 'name',
    title: { en: 'And *who are you?*', id: 'Dengan siapa *kami berbicara?*' },
    inputs: [
      {
        field: 'fullName',
        label: { en: 'Full name', id: 'Nama lengkap' },
        error: { en: 'Please choose a title and enter your name.', id: 'Mohon pilih sapaan dan isi nama Anda.' },
        autoComplete: 'name',
      },
    ],
  },
  {
    id: 'job',
    title: { en: 'What is your role, *{name}?*', id: 'Apa jabatan Anda, *{name}?*' },
    choice: {
      field: 'jobTitle',
      other: { en: 'Tell us your role', id: 'Sebutkan jabatan Anda' },
      compact: true,
      options: [
        { value: 'Owner', label: { en: 'Owner', id: 'Pemilik' } },
        { value: 'Founder', label: { en: 'Founder', id: 'Pendiri' } },
        plain('CEO'),
        { value: 'Director', label: { en: 'Director', id: 'Direktur' } },
        { value: 'Manager', label: { en: 'Manager', id: 'Manajer' } },
        { value: 'Marketing Manager', label: { en: 'Marketing Manager', id: 'Manajer Pemasaran' } },
        { value: 'Export Manager', label: { en: 'Export Manager', id: 'Manajer Ekspor' } },
        plain('Business Development'),
      ],
    },
  },
  {
    id: 'contact',
    title: { en: 'Where can *we reach you?*', id: 'Ke mana kami bisa *menghubungi Anda?*' },
    hint: {
      en: 'We only use this to follow up on your registration.',
      id: 'Hanya kami pakai untuk menindaklanjuti pendaftaran Anda.',
    },
    inputs: [
      {
        field: 'email',
        label: { en: 'Email', id: 'Email' },
        error: { en: 'Please check your email address.', id: 'Mohon periksa alamat email Anda.' },
        placeholder: 'name@company.com',
        type: 'email',
        autoComplete: 'email',
      },
      {
        field: 'countryCode',
        label: { en: 'Code', id: 'Kode' },
        error: { en: 'Please enter a country code, like +62.', id: 'Mohon isi kode negara, contoh +62.' },
        placeholder: '+62',
        type: 'tel',
        autoComplete: 'tel-country-code',
      },
      {
        field: 'mobileNumber',
        label: { en: 'Mobile number', id: 'Nomor HP' },
        error: { en: 'Please check your mobile number.', id: 'Mohon periksa nomor HP Anda.' },
        placeholder: '812 3456 7890',
        type: 'tel',
        autoComplete: 'tel-national',
      },
    ],
  },
];

export const UI = {
  welcomeEyebrow: same('D-8 Halal Expo Indonesia 2027'),
  welcomeTitle: { en: 'Your Brand *Meets the World*', id: 'Brand Anda *Bertemu Dunia*' },
  welcomeText: {
    en: 'Answer a few quick questions to register as an exhibitor. It takes about 2 minutes.',
    id: 'Jawab beberapa pertanyaan singkat untuk mendaftar sebagai exhibitor. Hanya sekitar 2 menit.',
  },
  date: { en: '13–17 *October 2027*', id: '13–17 *Oktober 2027*' },
  dateNote: { en: 'Five days of opportunity', id: 'Lima hari penuh peluang' },
  venue: same('ICE BSD'),
  venueNote: same('BSD City, Tangerang, Indonesia'),
  start: { en: "Let's start", id: 'Mulai' },
  resume: { en: 'Continue where you left off', id: 'Lanjutkan yang tadi' },
  next: { en: 'Continue', id: 'Lanjut' },
  back: { en: 'Back', id: 'Kembali' },
  close: { en: 'Back to the website', id: 'Kembali ke website' },
  progress: { en: 'Progress', id: 'Kemajuan' },
  other: { en: 'Other', id: 'Lainnya' },
  salutation: { en: 'Title', id: 'Sapaan' },
  otherError: { en: 'Please fill this in.', id: 'Mohon diisi.' },
  reviewTitle: { en: 'Is everything *correct?*', id: 'Sudah *benar semua?*' },
  reviewHint: { en: 'Tap an answer to change it.', id: 'Ketuk jawaban untuk mengubahnya.' },
  send: { en: 'Send registration', id: 'Kirim pendaftaran' },
  sending: { en: 'Sending…', id: 'Mengirim…' },
  sendError: {
    en: 'Your registration was not sent. Your answers are still here, please try again.',
    id: 'Pendaftaran belum terkirim. Jawaban Anda masih tersimpan, silakan coba lagi.',
  },
  doneTitle: { en: 'Thank you, *{name}!*', id: 'Terima kasih, *{name}!*' },
  doneText: {
    en: 'We have received the registration of {company}. Our team will contact you by email or phone.',
    id: 'Pendaftaran {company} sudah kami terima. Tim kami akan menghubungi Anda lewat email atau telepon.',
  },
} satisfies Record<string, LocalText>;

export const REVIEW_LABELS: Record<string, LocalText> = {
  category: { en: 'Business', id: 'Bidang bisnis' },
  market: { en: 'Market', id: 'Target pasar' },
  company: { en: 'Company', id: 'Perusahaan' },
  country: { en: 'Country', id: 'Negara' },
  address: { en: 'Address', id: 'Alamat' },
  name: { en: 'Name', id: 'Nama' },
  job: { en: 'Role', id: 'Jabatan' },
  contact: { en: 'Contact', id: 'Kontak' },
};
