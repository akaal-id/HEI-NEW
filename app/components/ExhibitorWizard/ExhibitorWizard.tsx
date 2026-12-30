'use client';

import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import Image from 'next/image';
import {
  CalendarDays, Check, Cpu, Handshake, Landmark, Leaf, MapPin, Pencil, Pill, Plane, Shirt, ShoppingBag,
  Sparkles, Store, Truck, Users, Utensils, Wallet, type LucideIcon,
} from 'lucide-react';
import Button from '../Button/Button';
import Dropdown, { type DropdownOption } from './Dropdown';
import {
  FIELDS, isValid, REVIEW_LABELS, SALUTATIONS, STEPS, UI,
  type Answers, type Field, type Step,
} from '../../data/exhibitorWizard';
import { COUNTRIES, countryLabel, D8_MEMBERS } from '../../data/countries';
import { siteLanguage, type LocalText } from '../../lib/locale';
import styles from './ExhibitorWizard.module.css';

const ICONS: Record<string, LucideIcon> = {
  food: Utensils, cosmetics: Sparkles, fashion: Shirt, pharma: Pill, tourism: Plane, finance: Wallet,
  logistics: Truck, technology: Cpu, agriculture: Leaf, retail: Store,
  b2b: Handshake, b2c: ShoppingBag, both: Users, government: Landmark,
};

const DRAFT_KEY = 'hei-exhibitor-draft';
const TAP_DELAY_MS = 280;

const WELCOME = -1;
const REVIEW = STEPS.length;
const DONE = STEPS.length + 1;

const EMPTY = Object.fromEntries(FIELDS.map((field) => [field, ''])) as Answers;

interface Draft {
  step: number;
  answers: Answers;
}

function read<T>(key: string): T | null {
  try {
    return JSON.parse(localStorage.getItem(key) ?? 'null') as T | null;
  } catch {
    return null;
  }
}

/** Storage can be blocked; the wizard then simply does not remember. */
function write(key: string, value: unknown) {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, JSON.stringify(value));
  } catch {}
}

const isListed = (step: Step, value: string) => Boolean(step.choice?.options.some((option) => option.value === value));

const stepFields = (step: Step): Field[] => {
  if (step.choice) return [step.choice.field];
  const fields = step.inputs?.map((input) => input.field) ?? [];
  return step.id === 'name' ? ['salutation', ...fields] : fields;
};

/** The draft lives in the browser, so the wizard starts after hydration. */
export default function ExhibitorWizard() {
  const isClient = useSyncExternalStore(() => () => {}, () => true, () => false);
  return isClient ? <Wizard /> : <main className={styles.page} />;
}

function Wizard() {
  const locale = siteLanguage();
  const [draft] = useState(() => read<Draft>(DRAFT_KEY));
  /** The offer email links here with the category already chosen. */
  const [category] = useState(() => new URLSearchParams(window.location.search).get('category')?.trim().slice(0, 200));
  const [answers, setAnswers] = useState<Answers>({
    ...EMPTY,
    ...draft?.answers,
    ...(category ? { businessCategory: category } : {}),
  });
  const [step, setStep] = useState(WELCOME);
  const [isBack, setIsBack] = useState(false);
  /** Editing one answer from the review goes straight back to the review. */
  const [isEditing, setIsEditing] = useState(false);
  const [isOther, setIsOther] = useState(false);
  const [showErrors, setShowErrors] = useState(false);
  const [status, setStatus] = useState<'idle' | 'sending' | 'error'>('idle');
  const bodyRef = useRef<HTMLDivElement>(null);
  const tapTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const honeypot = useRef<HTMLInputElement>(null);

  const fill = (text: string) =>
    text
      .replace('{company}', () => answers.companyName.trim())
      .replace('{name}', () => answers.fullName.trim().split(/\s+/)[0]);
  const t = (text: LocalText) => fill(text[locale]);
  const title = (text: LocalText) =>
    text[locale].split('*').map((part, index) => (index % 2 ? <span key={index}>{fill(part)}</span> : fill(part)));

  const [countries] = useState<DropdownOption[]>(() => {
    const rank = (iso: string) => (D8_MEMBERS.includes(iso) ? D8_MEMBERS.indexOf(iso) : D8_MEMBERS.length);
    return COUNTRIES
      .map((country) => ({
        rank: rank(country.iso),
        key: country.name,
        label: countryLabel(country, locale),
        note: country.dial,
        search: `${country.name} ${country.alias ?? ''}`,
        group: t(D8_MEMBERS.includes(country.iso) ? UI.d8Members : UI.allCountries),
      }))
      .sort((a, b) => a.rank - b.rank || a.label.localeCompare(b.label, locale));
  });

  const current = STEPS[step] as Step | undefined;

  useEffect(() => {
    if (step === WELCOME) return;
    write(DRAFT_KEY, step === DONE ? null : { step, answers });
  }, [step, answers]);

  // Typing can start at once, and screen readers hear the new question.
  useEffect(() => {
    const target = bodyRef.current?.querySelector<HTMLElement>('[data-focus]') ?? bodyRef.current?.querySelector('h1');
    if (step !== WELCOME) target?.focus();
  }, [step, isOther]);

  useEffect(() => () => clearTimeout(tapTimer.current), []);

  const goTo = (next: number) => {
    clearTimeout(tapTimer.current);
    const target = STEPS[next] as Step | undefined;
    const value = target?.choice ? answers[target.choice.field] : '';
    setIsBack(next < step);
    setIsOther(Boolean(target && value && !isListed(target, value)));
    setShowErrors(false);
    setStatus('idle');
    setStep(next);
    window.scrollTo(0, 0);
  };

  const goNext = () => {
    goTo(isEditing ? REVIEW : step + 1);
    setIsEditing(false);
  };

  const goBack = () => {
    goTo(isEditing ? REVIEW : step - 1);
    setIsEditing(false);
  };

  const setAnswer = (field: Field, value: string) => {
    const dial = field === 'country' && COUNTRIES.find((country) => country.name === value)?.dial;
    setAnswers((previous) => ({
      ...previous,
      [field]: value,
      ...(dial ? { countryCode: dial } : {}),
    }));
  };

  const pick = (field: Field, value: string) => {
    setAnswer(field, value);
    setIsOther(false);
    clearTimeout(tapTimer.current);
    tapTimer.current = setTimeout(goNext, TAP_DELAY_MS);
  };

  const pickOther = (choiceStep: Step) => {
    clearTimeout(tapTimer.current);
    if (choiceStep.choice && isListed(choiceStep, answers[choiceStep.choice.field])) setAnswer(choiceStep.choice.field, '');
    setIsOther(true);
  };

  const send = async () => {
    setStatus('sending');
    try {
      const response = await fetch('/api/exhibitors', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...answers, website: honeypot.current?.value }),
      });
      if (!response.ok) throw new Error(String(response.status));
      goTo(DONE);
    } catch {
      setStatus('error');
    }
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (status === 'sending') return;
    if (step === REVIEW) {
      const incomplete = STEPS.findIndex((item) => stepFields(item).some((field) => !isValid(field, answers[field])));
      if (incomplete === -1) void send();
      else goTo(incomplete);
      return;
    }
    if (current && stepFields(current).some((field) => !isValid(field, answers[field]))) {
      setShowErrors(true);
      return;
    }
    goNext();
  };

  const label = (item: Step): string => {
    if (item.choice) {
      const value = answers[item.choice.field];
      const option = item.choice.options.find((entry) => entry.value === value);
      return option ? t(option.label) : value;
    }
    if (item.id === 'name') {
      const salutation = SALUTATIONS.find((entry) => entry.value === answers.salutation);
      return `${salutation ? t(salutation.label) : ''} ${answers.fullName}`.trim();
    }
    if (item.id === 'country') {
      const country = COUNTRIES.find((entry) => entry.name === answers.country);
      return country ? countryLabel(country, locale) : answers.country;
    }
    // The invisible marks keep the + in front in Arabic and Persian.
    if (item.id === 'contact') return `${answers.email}\n\u2066${answers.countryCode} ${answers.mobileNumber}\u2069`;
    return stepFields(item).map((field) => answers[field]).join(' ');
  };

  const renderStep = (item: Step) => (
    <>
      <h1 className={styles.title} tabIndex={-1}>{title(item.title)}</h1>
      {item.hint && <p className={styles.hint}>{t(item.hint)}</p>}

      {item.choice && (
        <>
          <div className={`${styles.options} ${item.choice.compact ? styles.compact : ''}`}>
            {item.choice.options.map((option) => {
              const Icon = option.icon ? ICONS[option.icon] : null;
              const isPicked = !isOther && answers[item.choice!.field] === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  className={styles.option}
                  aria-pressed={isPicked}
                  onClick={() => pick(item.choice!.field, option.value)}
                >
                  {Icon && <Icon aria-hidden="true" />}
                  <span>{t(option.label)}</span>
                </button>
              );
            })}
            <button type="button" className={styles.option} aria-pressed={isOther} onClick={() => pickOther(item)}>
              {!item.choice.compact && <Pencil aria-hidden="true" />}
              <span>{t(UI.other)}</span>
            </button>
          </div>
          {isOther && (
            <label className={styles.field}>
              <span>{t(item.choice.other)}</span>
              <input
                data-focus
                value={answers[item.choice.field]}
                maxLength={200}
                aria-invalid={showErrors && !isValid(item.choice.field, answers[item.choice.field])}
                onChange={(event) => setAnswer(item.choice!.field, event.target.value)}
              />
              {showErrors && !isValid(item.choice.field, answers[item.choice.field]) && (
                <em role="alert">{t(UI.otherError)}</em>
              )}
            </label>
          )}
        </>
      )}

      {item.id === 'name' && (
        <div className={styles.titles} role="group" aria-label={t(UI.salutation)}>
          {SALUTATIONS.map((option) => (
            <button
              key={option.value}
              type="button"
              className={styles.option}
              aria-pressed={answers.salutation === option.value}
              onClick={() => setAnswer('salutation', option.value)}
            >
              <span>{t(option.label)}</span>
            </button>
          ))}
        </div>
      )}

      {item.inputs && (
        <div className={styles.fields}>
          {item.inputs.map((input, index) => {
            const hasError =
              showErrors &&
              (!isValid(input.field, answers[input.field]) || (item.id === 'name' && !answers.salutation));
            const placeholder = typeof input.placeholder === 'object' ? t(input.placeholder) : input.placeholder;
            if (input.type === 'country' || input.type === 'dial') {
              const isDial = input.type === 'dial';
              // Several countries share a code: mark the chosen country if the code is still its own.
              const sameDial = countries.filter((option) => option.note === answers.countryCode).map((option) => option.key);
              const dialCountry = sameDial.includes(answers.country) ? answers.country : sameDial[0];
              return (
                <div key={input.field} className={`${styles.field} ${isDial ? styles.code : ''}`}>
                  <Dropdown
                    label={t(input.label)}
                    options={countries}
                    selected={isDial ? dialCountry : answers.country}
                    text={isDial ? answers.countryCode : label(item)}
                    placeholder={placeholder ?? ''}
                    texts={{ search: t(UI.search), noMatch: t(UI.noMatch), useTyped: t(UI.useTyped) }}
                    isInvalid={hasError}
                    onPick={(option) => (isDial ? setAnswer(input.field, option.note ?? '') : pick(input.field, option.key))}
                    onUseTyped={isDial ? undefined : (text) => pick(input.field, text)}
                  />
                  {hasError && <em role="alert">{t(input.error)}</em>}
                </div>
              );
            }
            const props = {
              value: answers[input.field],
              placeholder,
              autoComplete: input.autoComplete,
              'aria-invalid': hasError,
              'data-focus': index === 0 && item.id !== 'name' ? true : undefined,
              onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
                setAnswer(input.field, event.target.value),
            };
            return (
              <label key={input.field} className={`${styles.field} ${input.field === 'countryCode' ? styles.code : ''}`}>
                <span>{t(input.label)}</span>
                {input.type === 'textarea' ? (
                  <textarea rows={3} maxLength={500} {...props} />
                ) : (
                  <input type={input.type ?? 'text'} maxLength={200} {...props} />
                )}
                {hasError && <em role="alert">{t(input.error)}</em>}
              </label>
            );
          })}
        </div>
      )}
    </>
  );

  const isIntro = step === WELCOME || step === DONE;

  return (
    // It has its own texts in every language, so Google stays out.
    <main className={styles.page} translate="no">
      {!isIntro && (
        <div
          className={styles.progress}
          role="progressbar"
          aria-label={t(UI.progress)}
          aria-valuemin={0}
          aria-valuemax={STEPS.length + 1}
          aria-valuenow={step + 1}
        >
          <span style={{ transform: `scaleX(${(step + 1) / (STEPS.length + 1)})` }} />
        </div>
      )}

      <form className={styles.form} onSubmit={handleSubmit} noValidate>
        <div ref={bodyRef} key={step} dir={locale === 'ar' || locale === 'fa' ? 'rtl' : undefined} className={`${styles.body} ${isIntro ? styles.intro : ''} ${isBack ? styles.fromLeft : ''}`}>
          {step === WELCOME && (
            <>
              <p className={styles.eyebrow} lang="en">{t(UI.welcomeEyebrow)}</p>
              <h1 className={styles.headline}>{title(UI.welcomeTitle)}</h1>
              <div className={styles.info}>
                <p>{t(UI.welcomeText)}</p>
                <ul className={styles.details}>
                  <li>
                    <CalendarDays aria-hidden="true" />
                    <span><strong>{title(UI.date)}</strong>{t(UI.dateNote)}</span>
                  </li>
                  <li>
                    <MapPin aria-hidden="true" />
                    <span><strong>{t(UI.venue)}</strong>{t(UI.venueNote)}</span>
                  </li>
                </ul>
              </div>
              <Button variant="yellow" onClick={() => goTo(draft ? Math.min(Math.max(draft.step, 0), REVIEW) : category ? 1 : 0)}>
                {t(draft ? UI.resume : UI.start)}
              </Button>
            </>
          )}

          {current && renderStep(current)}

          {step === REVIEW && (
            <>
              <h1 className={styles.title} tabIndex={-1}>{title(UI.reviewTitle)}</h1>
              <p className={styles.hint}>{t(UI.reviewHint)}</p>
              <ul className={styles.review}>
                {STEPS.map((item, index) => (
                  <li key={item.id}>
                    <button type="button" disabled={status === 'sending'} onClick={() => { goTo(index); setIsEditing(true); }}>
                      <span>{t(REVIEW_LABELS[item.id])}</span>
                      <strong>{label(item)}</strong>
                      <Pencil aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ul>
              {status === 'error' && <p className={styles.sendError} role="alert">{t(UI.sendError)}</p>}
            </>
          )}

          {step === DONE && (
            <>
              <span className={styles.success}><Check aria-hidden="true" /></span>
              <h1 className={styles.title} tabIndex={-1}>{title(UI.doneTitle)}</h1>
              <p className={styles.hint}>{t(UI.doneText)}</p>
              <Button href="/">{t(UI.close)}</Button>
            </>
          )}
        </div>

        <input ref={honeypot} type="text" name="website" className={styles.trap} tabIndex={-1} autoComplete="off" aria-hidden="true" />

        {!isIntro && (
          <footer className={styles.footer}>
            <Button variant="secondary" onClick={goBack} disabled={status === 'sending'}>{t(UI.back)}</Button>
            <Button type="submit" variant={step === REVIEW ? 'yellow' : 'primary'} disabled={status === 'sending'}>
              {t(step !== REVIEW ? UI.next : status === 'sending' ? UI.sending : UI.send)}
            </Button>
          </footer>
        )}
      </form>

      {isIntro && (
        <div className={styles.building} aria-hidden="true">
          <Image src="/hero/ice-bsd-building.webp" alt="" width={2492} height={1364} sizes="(max-width: 768px) 200vw, (max-width: 1024px) 160vw, 106vw" priority />
        </div>
      )}
    </main>
  );
}
