import { useState, useRef, useEffect, useId } from 'react';
import { X, Search, Plus, ChevronDown } from 'lucide-react';

const MultiSelect = ({
  label,
  options = [],
  selected = [],
  onChange,
  placeholder = 'Search and select…',
  searchable = true,
  allowCustom = false,
  maxItems,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const dropdownRef = useRef(null);
  const inputRef = useRef(null);
  const id = useId();
  const labelId = `${id}-label`;
  const listId = `${id}-list`;

  const isMaxed = maxItems != null && selected.length >= maxItems;

  const filteredOptions = options.filter(
    (o) => o.toLowerCase().includes(searchTerm.toLowerCase()) && !selected.includes(o)
  );

  const showAddRow =
    allowCustom &&
    searchTerm.trim().length > 0 &&
    !options.some((o) => o.toLowerCase() === searchTerm.trim().toLowerCase()) &&
    !selected.includes(searchTerm.trim());

  const totalRows = filteredOptions.length + (showAddRow ? 1 : 0);

  useEffect(() => {
    const handler = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsOpen(false);
        setSearchTerm('');
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  useEffect(() => {
    if (isOpen && inputRef.current && searchable) inputRef.current.focus();
  }, [isOpen, searchable]);

  const addItem = (value) => {
    const trimmed = value.trim();
    if (!trimmed || selected.includes(trimmed) || isMaxed) return;
    onChange([...selected, trimmed]);
    setSearchTerm('');
    setHighlightedIndex(-1);
    inputRef.current?.focus();
  };

  const removeItem = (value) => onChange(selected.filter((s) => s !== value));

  const handleKeyDown = (e) => {
    if (!isOpen) {
      if (e.key === 'ArrowDown' || e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setIsOpen(true); }
      return;
    }
    switch (e.key) {
      case 'ArrowDown': e.preventDefault(); setHighlightedIndex((i) => (i < totalRows - 1 ? i + 1 : i)); break;
      case 'ArrowUp': e.preventDefault(); setHighlightedIndex((i) => (i > 0 ? i - 1 : 0)); break;
      case 'Enter':
        e.preventDefault();
        if (highlightedIndex >= 0 && highlightedIndex < filteredOptions.length) addItem(filteredOptions[highlightedIndex]);
        else if (showAddRow && highlightedIndex === filteredOptions.length) addItem(searchTerm);
        else if (allowCustom && searchTerm.trim()) addItem(searchTerm);
        break;
      case 'Escape': e.stopPropagation(); setIsOpen(false); setSearchTerm(''); break;
      case 'Backspace': if (searchTerm === '' && selected.length > 0) removeItem(selected[selected.length - 1]); break;
      default: break;
    }
  };

  const optionClass = (active) =>
    `flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm transition-colors ${active ? 'bg-brand-soft text-brand-ink' : 'text-ink hover:bg-sunken'}`;

  return (
    <div ref={dropdownRef} className="relative">
      {label && <span id={labelId} className="field-label">{label}</span>}
      <div
        role="combobox"
        aria-expanded={isOpen}
        aria-haspopup="listbox"
        aria-controls={listId}
        aria-labelledby={label ? labelId : undefined}
        tabIndex={0}
        onClick={() => { if (!isMaxed) setIsOpen((v) => !v); }}
        onKeyDown={handleKeyDown}
        className={`field relative flex min-h-11 cursor-pointer flex-wrap items-center gap-1.5 py-1.5 pr-9 pl-1.5 ${isOpen ? 'border-brand shadow-[0_0_0_3px_color-mix(in_srgb,var(--brand)_20%,transparent)]' : ''}`}
      >
        {selected.map((item) => (
          <span key={item} className="inline-flex items-center gap-1 rounded-[0.4375rem] bg-brand-soft py-1 pr-1 pl-2.5 text-[0.8125rem] font-medium text-brand-ink">
            {item}
            <button
              type="button"
              aria-label={`Remove ${item}`}
              onClick={(e) => { e.stopPropagation(); removeItem(item); }}
              className="flex size-5 items-center justify-center rounded-[0.3125rem] hover:bg-brand/15"
            >
              <X size={12} aria-hidden="true" />
            </button>
          </span>
        ))}
        {selected.length === 0 && <span className="px-2 text-[0.9375rem] text-ink-3">{placeholder}</span>}
        <ChevronDown size={16} className={`pointer-events-none absolute right-3.5 text-ink-3 transition-transform ${isOpen ? 'rotate-180' : ''}`} aria-hidden="true" />
      </div>

      {isOpen && (
        <div className="absolute inset-x-0 top-full z-30 mt-1.5 overflow-hidden rounded-2xl border border-line bg-elevated shadow-[var(--shadow-pop)]">
          {searchable && (
            <div className="relative border-b border-line">
              <Search size={15} className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-ink-3" aria-hidden="true" />
              <input
                ref={inputRef}
                type="text"
                value={searchTerm}
                onChange={(e) => { setSearchTerm(e.target.value); setHighlightedIndex(-1); }}
                onKeyDown={handleKeyDown}
                placeholder={allowCustom ? 'Search or type to add…' : 'Search…'}
                aria-label="Search options"
                aria-controls={listId}
                className="h-11 w-full bg-transparent pr-3 pl-10 text-sm text-ink outline-none placeholder:text-ink-3"
              />
            </div>
          )}
          <div id={listId} role="listbox" aria-multiselectable="true" className="max-h-60 overflow-y-auto p-1.5">
            {filteredOptions.length === 0 && !showAddRow ? (
              <div className="px-3 py-3 text-sm text-ink-3">
                {searchTerm ? (allowCustom ? `Press Enter to add "${searchTerm}"` : 'No options found') : 'Nothing left to select'}
              </div>
            ) : (
              <>
                {filteredOptions.map((option, index) => (
                  <button
                    key={option}
                    type="button"
                    role="option"
                    aria-selected={highlightedIndex === index}
                    onClick={() => addItem(option)}
                    onMouseEnter={() => setHighlightedIndex(index)}
                    className={optionClass(highlightedIndex === index)}
                  >
                    {option}
                  </button>
                ))}
                {showAddRow && (
                  <button
                    type="button"
                    role="option"
                    aria-selected={highlightedIndex === filteredOptions.length}
                    onClick={() => addItem(searchTerm)}
                    onMouseEnter={() => setHighlightedIndex(filteredOptions.length)}
                    className={`${optionClass(highlightedIndex === filteredOptions.length)} font-medium`}
                  >
                    <Plus size={14} aria-hidden="true" /> Add &ldquo;{searchTerm.trim()}&rdquo;
                  </button>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default MultiSelect;
