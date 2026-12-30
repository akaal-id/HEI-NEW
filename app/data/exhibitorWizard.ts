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
  placeholder?: string | LocalText;
  /** 'country' and 'dial' are searchable dropdowns. */
  type?: 'text' | 'email' | 'tel' | 'textarea' | 'country' | 'dial';
  autoComplete?: string;
}

/** Titles may use {company} and {name}; *stars* mark the highlighted part. */
export interface Step {
  id: string;
  title: LocalText;
  hint?: LocalText;
  /** Tap one to answer. */
  choice?: { field: Field; options: Option[]; other: LocalText; compact?: boolean };
  inputs?: Input[];
}

const same = (text: string): LocalText => ({ en: text, id: text, tr: text, fa: text, ar: text, 'zh-CN': text });

export const SALUTATIONS: Option[] = [
  { value: 'Mr.', label: {
    en: 'Mr.',
    id: 'Bapak',
    tr: 'Bay',
    fa: 'آقای',
    ar: 'السيد',
    'zh-CN': '先生',
  } },
  { value: 'Mrs.', label: {
    en: 'Mrs.',
    id: 'Ibu',
    tr: 'Bayan (Evli)',
    fa: 'خانم',
    ar: 'السيدة',
    'zh-CN': '女士',
  } },
  { value: 'Ms.', label: {
    en: 'Ms.',
    id: 'Saudari',
    tr: 'Bayan',
    fa: 'دوشیزه',
    ar: 'الآنسة',
    'zh-CN': '小姐',
  } },
  { value: 'Dr.', label: {
    en: 'Dr.',
    id: 'Dr.',
    tr: 'Dr.',
    fa: 'دکتر',
    ar: 'الدكتور',
    'zh-CN': '博士',
  } },
];

export const STEPS: Step[] = [
  {
    id: 'category',
    title: {
      en: 'What does *your business do?*',
      id: 'Bisnis Anda *bergerak di bidang apa?*',
      tr: 'Hangi alanda *faaliyet gösteriyorsunuz?*',
      fa: 'کسب‌وکار شما *در چه زمینه‌ای است؟*',
      ar: 'ما هو *مجال عملكم؟*',
      'zh-CN': '贵公司 *从事什么行业？*',
    },
    hint: {
      en: 'Pick the closest match.',
      id: 'Pilih yang paling mendekati.',
      tr: 'Size en yakın olanı seçin.',
      fa: 'نزدیک‌ترین گزینه را انتخاب کنید.',
      ar: 'اختر الأقرب إلى نشاطك.',
      'zh-CN': '请选择最接近的一项。',
    },
    choice: {
      field: 'businessCategory',
      other: {
        en: 'Tell us your field',
        id: 'Sebutkan bidang Anda',
        tr: 'Alanınızı yazın',
        fa: 'زمینهٔ فعالیت خود را بنویسید',
        ar: 'اكتب مجال عملك',
        'zh-CN': '请填写您的行业',
      },
      options: [
        { value: 'Food & Beverage', label: {
          en: 'Food & Beverage',
          id: 'Makanan & Minuman',
          tr: 'Gıda ve İçecek',
          fa: 'غذا و نوشیدنی',
          ar: 'الأغذية والمشروبات',
          'zh-CN': '食品饮料',
        }, icon: 'food' },
        { value: 'Cosmetics', label: {
          en: 'Cosmetics',
          id: 'Kosmetik',
          tr: 'Kozmetik',
          fa: 'آرایشی و بهداشتی',
          ar: 'مستحضرات التجميل',
          'zh-CN': '美妆',
        }, icon: 'cosmetics' },
        { value: 'Fashion', label: {
          en: 'Fashion',
          id: 'Fesyen',
          tr: 'Moda',
          fa: 'مد و پوشاک',
          ar: 'الأزياء',
          'zh-CN': '时尚服饰',
        }, icon: 'fashion' },
        { value: 'Pharmaceutical', label: {
          en: 'Pharma',
          id: 'Farmasi',
          tr: 'İlaç',
          fa: 'دارویی',
          ar: 'الأدوية',
          'zh-CN': '医药',
        }, icon: 'pharma' },
        { value: 'Tourism & Hospitality', label: {
          en: 'Tourism & Hospitality',
          id: 'Pariwisata & Perhotelan',
          tr: 'Turizm ve Konaklama',
          fa: 'گردشگری و هتلداری',
          ar: 'السياحة والضيافة',
          'zh-CN': '旅游与酒店',
        }, icon: 'tourism' },
        { value: 'Finance', label: {
          en: 'Finance',
          id: 'Keuangan',
          tr: 'Finans',
          fa: 'مالی',
          ar: 'التمويل',
          'zh-CN': '金融',
        }, icon: 'finance' },
        { value: 'Logistics & Supply Chain', label: {
          en: 'Logistics & Supply Chain',
          id: 'Logistik & Rantai Pasok',
          tr: 'Lojistik ve Tedarik Zinciri',
          fa: 'لجستیک و زنجیرهٔ تأمین',
          ar: 'الخدمات اللوجستية وسلسلة الإمداد',
          'zh-CN': '物流与供应链',
        }, icon: 'logistics' },
        { value: 'Technology', label: {
          en: 'Technology',
          id: 'Teknologi',
          tr: 'Teknoloji',
          fa: 'فناوری',
          ar: 'التقنية',
          'zh-CN': '科技',
        }, icon: 'technology' },
        { value: 'Agriculture & Agribusiness', label: {
          en: 'Agriculture',
          id: 'Pertanian & Agribisnis',
          tr: 'Tarım',
          fa: 'کشاورزی',
          ar: 'الزراعة',
          'zh-CN': '农业',
        }, icon: 'agriculture' },
        { value: 'Retail', label: {
          en: 'Retail',
          id: 'Ritel',
          tr: 'Perakende',
          fa: 'خرده‌فروشی',
          ar: 'تجارة التجزئة',
          'zh-CN': '零售',
        }, icon: 'retail' },
      ],
    },
  },
  {
    id: 'market',
    title: {
      en: 'Who do you want *to sell to?*',
      id: 'Siapa *target pasar Anda?*',
      tr: 'Kimlere *satış yapmak istiyorsunuz?*',
      fa: 'به چه کسانی *می‌خواهید بفروشید؟*',
      ar: 'لمن *تريد أن تبيع؟*',
      'zh-CN': '您的 *目标客户是谁？*',
    },
    choice: {
      field: 'marketSector',
      other: {
        en: 'Tell us your market',
        id: 'Sebutkan target pasar Anda',
        tr: 'Hedef pazarınızı yazın',
        fa: 'بازار هدف خود را بنویسید',
        ar: 'اكتب سوقك المستهدف',
        'zh-CN': '请填写您的目标市场',
      },
      options: [
        { value: 'B2B', label: {
          en: 'Other businesses (B2B)',
          id: 'Bisnis lain (B2B)',
          tr: 'Diğer firmalar (B2B)',
          fa: 'شرکت‌های دیگر (B2B)',
          ar: 'الشركات (B2B)',
          'zh-CN': '企业客户 (B2B)',
        }, icon: 'b2b' },
        { value: 'B2C', label: {
          en: 'Consumers (B2C)',
          id: 'Konsumen langsung (B2C)',
          tr: 'Tüketiciler (B2C)',
          fa: 'مصرف‌کنندگان (B2C)',
          ar: 'المستهلكون (B2C)',
          'zh-CN': '个人消费者 (B2C)',
        }, icon: 'b2c' },
        { value: 'B2B2C', label: {
          en: 'Both (B2B2C)',
          id: 'Keduanya (B2B2C)',
          tr: 'Her ikisi (B2B2C)',
          fa: 'هر دو (B2B2C)',
          ar: 'كلاهما (B2B2C)',
          'zh-CN': '两者皆有 (B2B2C)',
        }, icon: 'both' },
        { value: 'Government', label: {
          en: 'Government',
          id: 'Pemerintah',
          tr: 'Kamu kurumları',
          fa: 'دولت',
          ar: 'الجهات الحكومية',
          'zh-CN': '政府机构',
        }, icon: 'government' },
      ],
    },
  },
  {
    id: 'company',
    title: {
      en: "What is *your company's name?*",
      id: 'Apa nama *perusahaan Anda?*',
      tr: 'Şirketinizin *adı nedir?*',
      fa: 'نام *شرکت شما چیست؟*',
      ar: 'ما *اسم شركتكم؟*',
      'zh-CN': '贵公司 *叫什么名字？*',
    },
    inputs: [
      {
        field: 'companyName',
        label: {
          en: 'Company name',
          id: 'Nama perusahaan',
          tr: 'Şirket adı',
          fa: 'نام شرکت',
          ar: 'اسم الشركة',
          'zh-CN': '公司名称',
        },
        error: {
          en: 'Please enter your company name.',
          id: 'Mohon isi nama perusahaan.',
          tr: 'Lütfen şirket adınızı yazın.',
          fa: 'لطفاً نام شرکت را وارد کنید.',
          ar: 'يرجى إدخال اسم الشركة.',
          'zh-CN': '请填写公司名称。',
        },
        autoComplete: 'organization',
      },
    ],
  },
  {
    id: 'country',
    title: {
      en: 'Where is *{company}* based?',
      id: 'Di negara mana *{company}* berada?',
      tr: '*{company}* hangi ülkede?',
      fa: '*{company}* در کدام کشور است؟',
      ar: 'في أي دولة يقع مقر *{company}*؟',
      'zh-CN': '*{company}* 位于哪个国家？',
    },
    inputs: [
      {
        field: 'country',
        label: {
          en: 'Country',
          id: 'Negara',
          tr: 'Ülke',
          fa: 'کشور',
          ar: 'الدولة',
          'zh-CN': '国家/地区',
        },
        error: {
          en: 'Please choose your country.',
          id: 'Mohon pilih negara Anda.',
          tr: 'Lütfen ülkenizi seçin.',
          fa: 'لطفاً کشور خود را انتخاب کنید.',
          ar: 'يرجى اختيار الدولة.',
          'zh-CN': '请选择国家/地区。',
        },
        placeholder: {
          en: 'Choose your country',
          id: 'Pilih negara Anda',
          tr: 'Ülkenizi seçin',
          fa: 'کشور خود را انتخاب کنید',
          ar: 'اختر الدولة',
          'zh-CN': '选择国家/地区',
        },
        type: 'country',
      },
    ],
  },
  {
    id: 'address',
    title: {
      en: 'What is the address of *{company}?*',
      id: 'Di mana alamat *{company}?*',
      tr: '*{company}* adresi nedir?',
      fa: 'نشانی *{company}* چیست؟',
      ar: 'ما عنوان *{company}*؟',
      'zh-CN': '*{company}* 的地址是？',
    },
    inputs: [
      {
        field: 'companyAddress',
        label: {
          en: 'Company address',
          id: 'Alamat perusahaan',
          tr: 'Şirket adresi',
          fa: 'نشانی شرکت',
          ar: 'عنوان الشركة',
          'zh-CN': '公司地址',
        },
        error: {
          en: 'Please enter the address, up to 500 characters.',
          id: 'Mohon isi alamat, maksimal 500 karakter.',
          tr: 'Lütfen adresi yazın (en fazla 500 karakter).',
          fa: 'لطفاً نشانی را وارد کنید (حداکثر ۵۰۰ نویسه).',
          ar: 'يرجى إدخال العنوان، بحد أقصى 500 حرف.',
          'zh-CN': '请填写地址，最多 500 个字符。',
        },
        type: 'textarea',
        autoComplete: 'street-address',
      },
    ],
  },
  {
    id: 'name',
    title: {
      en: 'And *who are you?*',
      id: 'Dengan siapa *kami berbicara?*',
      tr: 'Sizi *tanıyalım*',
      fa: 'خودتان را *معرفی کنید*',
      ar: 'مع من *نتحدث؟*',
      'zh-CN': '请问 *怎么称呼您？*',
    },
    inputs: [
      {
        field: 'fullName',
        label: {
          en: 'Full name',
          id: 'Nama lengkap',
          tr: 'Ad soyad',
          fa: 'نام و نام خانوادگی',
          ar: 'الاسم الكامل',
          'zh-CN': '姓名',
        },
        error: {
          en: 'Please choose a title and enter your name.',
          id: 'Mohon pilih sapaan dan isi nama Anda.',
          tr: 'Lütfen hitap seçin ve adınızı yazın.',
          fa: 'لطفاً عنوان را انتخاب و نام خود را وارد کنید.',
          ar: 'يرجى اختيار اللقب وإدخال الاسم.',
          'zh-CN': '请选择称谓并填写姓名。',
        },
        autoComplete: 'name',
      },
    ],
  },
  {
    id: 'job',
    title: {
      en: 'What is your role, *{name}?*',
      id: 'Apa jabatan Anda, *{name}?*',
      tr: 'Göreviniz nedir, *{name}?*',
      fa: 'سمت شما چیست، *{name}؟*',
      ar: 'ما منصبك يا *{name}؟*',
      'zh-CN': '*{name}*，您的职位是？',
    },
    choice: {
      field: 'jobTitle',
      other: {
        en: 'Tell us your role',
        id: 'Sebutkan jabatan Anda',
        tr: 'Görevinizi yazın',
        fa: 'سمت خود را بنویسید',
        ar: 'اكتب منصبك',
        'zh-CN': '请填写您的职位',
      },
      compact: true,
      options: [
        { value: 'Owner', label: {
          en: 'Owner',
          id: 'Pemilik',
          tr: 'Şirket Sahibi',
          fa: 'مالک',
          ar: 'المالك',
          'zh-CN': '企业主',
        } },
        { value: 'Founder', label: {
          en: 'Founder',
          id: 'Pendiri',
          tr: 'Kurucu',
          fa: 'بنیان‌گذار',
          ar: 'المؤسس',
          'zh-CN': '创始人',
        } },
        {
          value: 'CEO',
          label: { en: 'CEO', id: 'CEO', tr: 'CEO', fa: 'مدیرعامل', ar: 'الرئيس التنفيذي', 'zh-CN': '首席执行官' },
        },
        { value: 'Director', label: {
          en: 'Director',
          id: 'Direktur',
          tr: 'Direktör',
          fa: 'مدیر ارشد',
          ar: 'مدير عام',
          'zh-CN': '总监',
        } },
        { value: 'Manager', label: {
          en: 'Manager',
          id: 'Manajer',
          tr: 'Müdür',
          fa: 'مدیر',
          ar: 'مدير',
          'zh-CN': '经理',
        } },
        { value: 'Marketing Manager', label: {
          en: 'Marketing Manager',
          id: 'Manajer Pemasaran',
          tr: 'Pazarlama Müdürü',
          fa: 'مدیر بازاریابی',
          ar: 'مدير التسويق',
          'zh-CN': '市场经理',
        } },
        { value: 'Export Manager', label: {
          en: 'Export Manager',
          id: 'Manajer Ekspor',
          tr: 'İhracat Müdürü',
          fa: 'مدیر صادرات',
          ar: 'مدير التصدير',
          'zh-CN': '出口经理',
        } },
        {
          value: 'Business Development',
          label: { en: 'Business Development', id: 'Business Development', tr: 'İş Geliştirme', fa: 'توسعهٔ کسب‌وکار', ar: 'تطوير الأعمال', 'zh-CN': '业务拓展' },
        },
      ],
    },
  },
  {
    id: 'contact',
    title: {
      en: 'Where can *we reach you?*',
      id: 'Ke mana kami bisa *menghubungi Anda?*',
      tr: 'Size *nasıl ulaşabiliriz?*',
      fa: 'چگونه *با شما تماس بگیریم؟*',
      ar: 'كيف *نتواصل معك؟*',
      'zh-CN': '我们如何 *联系您？*',
    },
    hint: {
      en: 'We only use this to follow up on your registration.',
      id: 'Hanya kami pakai untuk menindaklanjuti pendaftaran Anda.',
      tr: 'Bu bilgileri yalnızca kaydınızla ilgili kullanırız.',
      fa: 'این اطلاعات فقط برای پیگیری ثبت‌نام شماست.',
      ar: 'نستخدم هذه البيانات لمتابعة تسجيلك فقط.',
      'zh-CN': '仅用于跟进您的报名。',
    },
    inputs: [
      {
        field: 'email',
        label: {
          en: 'Email',
          id: 'Email',
          tr: 'E-posta',
          fa: 'ایمیل',
          ar: 'البريد الإلكتروني',
          'zh-CN': '电子邮箱',
        },
        error: {
          en: 'Please check your email address.',
          id: 'Mohon periksa alamat email Anda.',
          tr: 'Lütfen e-posta adresinizi kontrol edin.',
          fa: 'لطفاً ایمیل خود را بررسی کنید.',
          ar: 'يرجى التحقق من البريد الإلكتروني.',
          'zh-CN': '请检查邮箱地址。',
        },
        placeholder: 'name@company.com',
        type: 'email',
        autoComplete: 'email',
      },
      {
        field: 'countryCode',
        label: {
          en: 'Code',
          id: 'Kode',
          tr: 'Kod',
          fa: 'کد',
          ar: 'الرمز',
          'zh-CN': '区号',
        },
        error: {
          en: 'Please choose a code.',
          id: 'Mohon pilih kode.',
          tr: 'Lütfen kod seçin.',
          fa: 'لطفاً کد را انتخاب کنید.',
          ar: 'يرجى اختيار الرمز.',
          'zh-CN': '请选择区号。',
        },
        placeholder: '+62',
        type: 'dial',
      },
      {
        field: 'mobileNumber',
        label: {
          en: 'Mobile number',
          id: 'Nomor HP',
          tr: 'Cep telefonu',
          fa: 'شماره موبایل',
          ar: 'رقم الجوال',
          'zh-CN': '手机号码',
        },
        error: {
          en: 'Please check your mobile number.',
          id: 'Mohon periksa nomor HP Anda.',
          tr: 'Lütfen telefon numaranızı kontrol edin.',
          fa: 'لطفاً شماره موبایل را بررسی کنید.',
          ar: 'يرجى التحقق من رقم الجوال.',
          'zh-CN': '请检查手机号码。',
        },
        placeholder: '812 3456 7890',
        type: 'tel',
        autoComplete: 'tel-national',
      },
    ],
  },
];

export const UI = {
  welcomeEyebrow: same('D-8 Halal Expo Indonesia 2027'),
  welcomeTitle: {
    en: 'Your Brand *Meets the World*',
    id: 'Brand Anda *Bertemu Dunia*',
    tr: 'Markanız *Dünyayla Buluşuyor*',
    fa: 'برند شما *در برابر جهان*',
    ar: 'علامتك التجارية *أمام العالم*',
    'zh-CN': '让您的品牌 *走向世界*',
  },
  welcomeText: {
    en: 'Answer a few quick questions to register as an exhibitor. It takes about 2 minutes.',
    id: 'Jawab beberapa pertanyaan singkat untuk mendaftar sebagai exhibitor. Hanya sekitar 2 menit.',
    tr: 'Birkaç kısa soruyu yanıtlayın, katılımcı kaydınızı yapın. Yaklaşık 2 dakika sürer.',
    fa: 'با پاسخ به چند سؤال کوتاه به‌عنوان غرفه‌دار ثبت‌نام کنید. حدود ۲ دقیقه زمان می‌برد.',
    ar: 'أجب عن بضعة أسئلة سريعة لتسجيل مشاركتك كعارض. يستغرق ذلك دقيقتين تقريبًا.',
    'zh-CN': '回答几个简单问题即可报名参展，约需 2 分钟。',
  },
  date: {
    en: '13–17 *October 2027*',
    id: '13–17 *Oktober 2027*',
    tr: '13–17 *Ekim 2027*',
    fa: '⁦13–17⁩ *اکتبر 2027*',
    ar: '⁦13–17⁩ *أكتوبر 2027*',
    'zh-CN': '2027年10月 *13–17日*',
  },
  dateNote: {
    en: 'Five days of opportunity',
    id: 'Lima hari penuh peluang',
    tr: 'Fırsat dolu beş gün',
    fa: 'پنج روز سرشار از فرصت',
    ar: 'خمسة أيام حافلة بالفرص',
    'zh-CN': '五天，尽享商机',
  },
  venue: same('ICE BSD'),
  venueNote: same('BSD City, Tangerang, Indonesia'),
  start: {
    en: "Let's start",
    id: 'Mulai',
    tr: 'Başlayalım',
    fa: 'شروع کنیم',
    ar: 'لنبدأ',
    'zh-CN': '开始报名',
  },
  resume: {
    en: 'Continue where you left off',
    id: 'Lanjutkan yang tadi',
    tr: 'Kaldığınız yerden devam edin',
    fa: 'ادامه از جایی که ماندید',
    ar: 'تابع من حيث توقفت',
    'zh-CN': '继续上次填写',
  },
  next: {
    en: 'Continue',
    id: 'Lanjut',
    tr: 'Devam',
    fa: 'ادامه',
    ar: 'متابعة',
    'zh-CN': '继续',
  },
  back: {
    en: 'Back',
    id: 'Kembali',
    tr: 'Geri',
    fa: 'بازگشت',
    ar: 'رجوع',
    'zh-CN': '返回',
  },
  close: {
    en: 'Back to the website',
    id: 'Kembali ke website',
    tr: 'Siteye dön',
    fa: 'بازگشت به سایت',
    ar: 'العودة إلى الموقع',
    'zh-CN': '返回网站',
  },
  progress: {
    en: 'Progress',
    id: 'Kemajuan',
    tr: 'İlerleme',
    fa: 'پیشرفت',
    ar: 'التقدم',
    'zh-CN': '进度',
  },
  other: {
    en: 'Other',
    id: 'Lainnya',
    tr: 'Diğer',
    fa: 'سایر',
    ar: 'أخرى',
    'zh-CN': '其他',
  },
  salutation: {
    en: 'Title',
    id: 'Sapaan',
    tr: 'Hitap',
    fa: 'عنوان',
    ar: 'اللقب',
    'zh-CN': '称谓',
  },
  search: {
    en: 'Search',
    id: 'Cari',
    tr: 'Ara',
    fa: 'جست‌وجو',
    ar: 'بحث',
    'zh-CN': '搜索',
  },
  noMatch: {
    en: 'Nothing found',
    id: 'Tidak ditemukan',
    tr: 'Sonuç bulunamadı',
    fa: 'چیزی پیدا نشد',
    ar: 'لا توجد نتائج',
    'zh-CN': '未找到结果',
  },
  useTyped: {
    en: 'Use “{text}”',
    id: 'Pakai “{text}”',
    tr: '“{text}” kullan',
    fa: 'استفاده از «{text}»',
    ar: 'استخدم «{text}»',
    'zh-CN': '使用“{text}”',
  },
  d8Members: {
    en: 'D-8 members',
    id: 'Anggota D-8',
    tr: 'D-8 üyeleri',
    fa: 'اعضای D-8',
    ar: 'أعضاء D-8',
    'zh-CN': 'D-8 成员国',
  },
  allCountries: {
    en: 'All countries',
    id: 'Semua negara',
    tr: 'Tüm ülkeler',
    fa: 'همهٔ کشورها',
    ar: 'جميع الدول',
    'zh-CN': '所有国家/地区',
  },
  otherError: {
    en: 'Please fill this in.',
    id: 'Mohon diisi.',
    tr: 'Lütfen bu alanı doldurun.',
    fa: 'لطفاً این بخش را پر کنید.',
    ar: 'يرجى تعبئة هذا الحقل.',
    'zh-CN': '请填写此项。',
  },
  reviewTitle: {
    en: 'Is everything *correct?*',
    id: 'Sudah *benar semua?*',
    tr: 'Bilgileriniz *doğru mu?*',
    fa: 'همه‌چیز *درست است؟*',
    ar: 'هل كل شيء *صحيح؟*',
    'zh-CN': '信息 *都正确吗？*',
  },
  reviewHint: {
    en: 'Tap an answer to change it.',
    id: 'Ketuk jawaban untuk mengubahnya.',
    tr: 'Değiştirmek için yanıta dokunun.',
    fa: 'برای تغییر، روی پاسخ بزنید.',
    ar: 'اضغط على أي إجابة لتعديلها.',
    'zh-CN': '点击答案即可修改。',
  },
  send: {
    en: 'Send registration',
    id: 'Kirim pendaftaran',
    tr: 'Kaydı gönder',
    fa: 'ارسال ثبت‌نام',
    ar: 'إرسال التسجيل',
    'zh-CN': '提交报名',
  },
  sending: {
    en: 'Sending…',
    id: 'Mengirim…',
    tr: 'Gönderiliyor…',
    fa: 'در حال ارسال…',
    ar: 'جارٍ الإرسال…',
    'zh-CN': '提交中…',
  },
  sendError: {
    en: 'Your registration was not sent. Your answers are still here, please try again.',
    id: 'Pendaftaran belum terkirim. Jawaban Anda masih tersimpan, silakan coba lagi.',
    tr: 'Kaydınız gönderilemedi. Yanıtlarınız duruyor, lütfen tekrar deneyin.',
    fa: 'ثبت‌نام ارسال نشد. پاسخ‌های شما محفوظ است، لطفاً دوباره تلاش کنید.',
    ar: 'لم يتم إرسال التسجيل. إجاباتك محفوظة، يرجى المحاولة مرة أخرى.',
    'zh-CN': '报名未能提交。您的填写内容仍在，请重试。',
  },
  doneTitle: {
    en: 'Thank you, *{name}!*',
    id: 'Terima kasih, *{name}!*',
    tr: 'Teşekkürler, *{name}!*',
    fa: 'سپاسگزاریم، *{name}!*',
    ar: 'شكرًا لك يا *{name}!*',
    'zh-CN': '谢谢您，*{name}！*',
  },
  doneText: {
    en: 'We have received the registration of {company}. Our team will contact you by email or phone.',
    id: 'Pendaftaran {company} sudah kami terima. Tim kami akan menghubungi Anda lewat email atau telepon.',
    tr: '{company} kaydını aldık. Ekibimiz sizinle e-posta veya telefonla iletişime geçecek.',
    fa: 'ثبت‌نام {company} دریافت شد. تیم ما از طریق ایمیل یا تلفن با شما تماس می‌گیرد.',
    ar: 'استلمنا تسجيل {company}. سيتواصل معك فريقنا عبر البريد الإلكتروني أو الهاتف.',
    'zh-CN': '我们已收到 {company} 的报名，团队将通过邮件或电话与您联系。',
  },
} satisfies Record<string, LocalText>;

export const REVIEW_LABELS: Record<string, LocalText> = {
  category: {
    en: 'Business',
    id: 'Bidang bisnis',
    tr: 'Sektör',
    fa: 'زمینهٔ کاری',
    ar: 'المجال',
    'zh-CN': '行业',
  },
  market: {
    en: 'Market',
    id: 'Target pasar',
    tr: 'Hedef pazar',
    fa: 'بازار هدف',
    ar: 'السوق',
    'zh-CN': '目标市场',
  },
  company: {
    en: 'Company',
    id: 'Perusahaan',
    tr: 'Şirket',
    fa: 'شرکت',
    ar: 'الشركة',
    'zh-CN': '公司',
  },
  country: {
    en: 'Country',
    id: 'Negara',
    tr: 'Ülke',
    fa: 'کشور',
    ar: 'الدولة',
    'zh-CN': '国家/地区',
  },
  address: {
    en: 'Address',
    id: 'Alamat',
    tr: 'Adres',
    fa: 'نشانی',
    ar: 'العنوان',
    'zh-CN': '地址',
  },
  name: {
    en: 'Name',
    id: 'Nama',
    tr: 'Ad soyad',
    fa: 'نام',
    ar: 'الاسم',
    'zh-CN': '姓名',
  },
  job: {
    en: 'Role',
    id: 'Jabatan',
    tr: 'Görev',
    fa: 'سمت',
    ar: 'المنصب',
    'zh-CN': '职位',
  },
  contact: {
    en: 'Contact',
    id: 'Kontak',
    tr: 'İletişim',
    fa: 'تماس',
    ar: 'التواصل',
    'zh-CN': '联系方式',
  },
};
