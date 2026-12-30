import { useEffect, useId, useRef, useState } from 'react';
import { Check, ChevronDown, Search } from 'lucide-react';
import styles from './Dropdown.module.css';

export interface DropdownOption {
  key: string;
  label: string;
  /** Small text on the right; searchable too. */
  note?: string;
  group?: string;
  /** Extra words to find it by. */
  search?: string;
}

interface Props {
  label: string;
  options: DropdownOption[];
  /** Key of the chosen option. */
  selected?: string;
  /** Shown when closed. */
  text: string;
  placeholder: string;
  texts: { search: string; noMatch: string; useTyped: string };
  isInvalid: boolean;
  onPick: (option: DropdownOption) => void;
  /** Offers what was typed as the answer when nothing matches. */
  onUseTyped?: (text: string) => void;
}

const NAVBAR_PX = 80;
/** Search, a full list and the gaps around them. */
const FULL_PANEL_PX = 364;

/** "cote" finds Côte d'Ivoire. */
const simplify = (text: string) => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim();

export default function Dropdown({
  label, options, selected, text, placeholder, texts, isInvalid, onPick, onUseTyped,
}: Props) {
  const id = useId();
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const [place, setPlace] = useState({ isUp: false, room: 0 });
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  const needle = simplify(query);
  const starts = (option: DropdownOption) => simplify(option.label).startsWith(needle);
  const matches = needle
    ? options
        .filter((option) => simplify(`${option.label} ${option.search ?? ''} ${option.note ?? ''}`).includes(needle))
        .sort((a, b) => Number(starts(b)) - Number(starts(a)))
    : options;
  const canUseTyped = Boolean(onUseTyped && !matches.length && query.trim());

  useEffect(() => {
    if (!isOpen) return;
    // On touch screens the keyboard would cover the list, so it only opens when the search is tapped.
    if (window.matchMedia('(pointer: fine)').matches) searchRef.current?.focus({ preventScroll: true });
    else panelRef.current?.focus({ preventScroll: true });
    const closeOutside = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setIsOpen(false);
    };
    document.addEventListener('pointerdown', closeOutside);
    return () => document.removeEventListener('pointerdown', closeOutside);
  }, [isOpen]);

  // Scrolls the list only, never the page.
  useEffect(() => {
    const list = listRef.current;
    const row = list?.querySelector<HTMLElement>('[data-active]');
    if (!list || !row) return;
    if (row.offsetTop < list.scrollTop + 40) list.scrollTop = row.offsetTop - 40;
    else if (row.offsetTop + row.offsetHeight > list.scrollTop + list.clientHeight) {
      list.scrollTop = row.offsetTop + row.offsetHeight - list.clientHeight;
    }
  }, [active, isOpen, query]);

  const open = () => {
    const { top, bottom } = triggerRef.current!.getBoundingClientRect();
    const below = window.innerHeight - bottom;
    const above = top - NAVBAR_PX;
    const isUp = below < FULL_PANEL_PX && above > below;
    setPlace({ isUp, room: isUp ? above : below });
    setQuery('');
    setActive(Math.max(options.findIndex((option) => option.key === selected), 0));
    setIsOpen(true);
  };

  const close = () => {
    setIsOpen(false);
    triggerRef.current?.focus({ preventScroll: true });
  };

  const choose = (option: DropdownOption | undefined) => {
    if (option) onPick(option);
    else if (canUseTyped) onUseTyped?.(query.trim());
    else return;
    close();
  };

  const handleKeys = (event: React.KeyboardEvent) => {
    if (event.nativeEvent.isComposing) return;
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      setActive(Math.min(Math.max(active + (event.key === 'ArrowDown' ? 1 : -1), 0), Math.max(matches.length - 1, 0)));
    } else if (event.key === 'Enter') {
      // Or it would also send the form.
      event.preventDefault();
      choose(matches[active]);
    } else if (event.key === 'Escape') {
      event.preventDefault();
      close();
    }
  };

  return (
    <div
      ref={rootRef}
      className={styles.root}
      onBlur={(event) => {
        if (event.relatedTarget && !rootRef.current?.contains(event.relatedTarget)) setIsOpen(false);
      }}
    >
      <span id={`${id}-label`}>{label}</span>
      <button
        ref={triggerRef}
        type="button"
        className={styles.trigger}
        data-focus
        data-invalid={isInvalid || undefined}
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        aria-labelledby={`${id}-label ${id}-value`}
        onClick={() => (isOpen ? close() : open())}
        onKeyDown={(event) => {
          if (event.key !== 'ArrowDown' || isOpen) return;
          event.preventDefault();
          open();
        }}
      >
        <span id={`${id}-value`} data-empty={!text || undefined}><bdi>{text || placeholder}</bdi></span>
        <ChevronDown aria-hidden="true" />
      </button>

      {isOpen && (
        <div
          ref={panelRef}
          className={`${styles.panel} ${place.isUp ? styles.up : ''}`}
          style={{ '--room': `${place.room}px` } as React.CSSProperties}
          role="dialog"
          aria-labelledby={`${id}-label`}
          tabIndex={-1}
          onKeyDown={handleKeys}
        >
          <div className={styles.search}>
            <Search aria-hidden="true" />
            <input
              ref={searchRef}
              role="combobox"
              aria-expanded="true"
              aria-autocomplete="list"
              aria-controls={`${id}-list`}
              aria-activedescendant={matches[active] ? `${id}-${active}` : undefined}
              aria-label={`${texts.search}: ${label}`}
              placeholder={texts.search}
              value={query}
              maxLength={200}
              autoComplete="off"
              autoCorrect="off"
              spellCheck={false}
              onChange={(event) => {
                setQuery(event.target.value);
                setActive(0);
              }}
            />
          </div>
          {/* Lenis would otherwise scroll the page instead of the list. */}
          <ul ref={listRef} id={`${id}-list`} role="listbox" aria-labelledby={`${id}-label`} className={styles.list} data-lenis-prevent>
            {matches.map((option, index) => (
              <li key={option.key} role="presentation">
                {!needle && option.group && option.group !== matches[index - 1]?.group && (
                  <span className={styles.group}>{option.group}</span>
                )}
                <div
                  id={`${id}-${index}`}
                  role="option"
                  aria-selected={option.key === selected}
                  data-active={index === active || undefined}
                  className={styles.option}
                  onPointerMove={() => setActive(index)}
                  onClick={() => choose(option)}
                >
                  <span>{option.label}</span>
                  {option.note && <small><bdi>{option.note}</bdi></small>}
                  {option.key === selected && <Check aria-hidden="true" />}
                </div>
              </li>
            ))}
          </ul>
          {!matches.length && (
            <div className={styles.none} role="status">
              {canUseTyped ? (
                <button type="button" onClick={() => choose(undefined)}>{texts.useTyped.replace('{text}', () => query.trim())}</button>
              ) : (
                texts.noMatch
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
