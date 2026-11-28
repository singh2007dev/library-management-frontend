import { useEffect, useId, useRef, useState } from "react";
import { Check, ChevronDown, LoaderCircle, Search } from "lucide-react";

function SearchSelect({
  label,
  placeholder,
  selected,
  onSelect,
  loadOptions,
  getLabel,
  getDescription,
  emptyMessage = "No matching records found.",
}) {
  const id = useId();
  const listId = `${id}-options`;
  const wrapperRef = useRef(null);
  const requestId = useRef(0);
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [options, setOptions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [activeIndex, setActiveIndex] = useState(-1);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    if (!open) return undefined;

    const currentRequestId = ++requestId.current;
    let cancelled = false;
    const timeout = window.setTimeout(async () => {
      setLoading(true);
      setError("");
      try {
        const response = await loadOptions(query.trim());
        if (!cancelled && currentRequestId === requestId.current) {
          setOptions(Array.isArray(response.data) ? response.data : []);
          setActiveIndex(-1);
        }
      } catch (loadError) {
        if (!cancelled && currentRequestId === requestId.current) {
          setOptions([]);
          setError(loadError.response?.data?.message || "Could not load options.");
        }
      } finally {
        if (!cancelled && currentRequestId === requestId.current) setLoading(false);
      }
    }, 250);

    return () => {
      cancelled = true;
      window.clearTimeout(timeout);
    };
  }, [loadOptions, open, query, retryCount]);

  useEffect(() => {
    if (!open) return undefined;
    const closeOnOutsideClick = (event) => {
      if (!wrapperRef.current?.contains(event.target)) {
        setOpen(false);
        setLoading(false);
      }
    };
    document.addEventListener("mousedown", closeOnOutsideClick);
    return () => document.removeEventListener("mousedown", closeOnOutsideClick);
  }, [open]);

  const chooseOption = (option) => {
    onSelect(option);
    setQuery("");
    setOpen(false);
    setLoading(false);
  };

  const handleKeyDown = (event) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setOpen(true);
      setLoading(true);
      setActiveIndex((index) => Math.min(index + 1, options.length - 1));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((index) => Math.max(index - 1, 0));
    } else if (event.key === "Enter" && open && activeIndex >= 0 && options[activeIndex]) {
      event.preventDefault();
      chooseOption(options[activeIndex]);
    } else if (event.key === "Escape" && open) {
      event.preventDefault();
      setOpen(false);
      setLoading(false);
    }
  };

  const handleInputChange = (event) => {
    const nextQuery = event.target.value;
    if (selected) onSelect(null);
    setQuery(nextQuery);
    setLoading(true);
    setError("");
    setOpen(true);
  };

  return (
    <div className="input-field search-select" ref={wrapperRef}>
      <label className="input-label" htmlFor={id}>{label}</label>
      <div className="search-select-control">
        <Search className="search-select-search-icon" size={16} aria-hidden="true" />
        <input
          id={id}
          className="input-control"
          type="text"
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={open}
          aria-controls={listId}
          aria-activedescendant={activeIndex >= 0 ? `${listId}-${activeIndex}` : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          autoComplete="off"
          required
          placeholder={placeholder}
          value={selected ? getLabel(selected) : query}
          onFocus={() => { setLoading(true); setOpen(true); }}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
        />
        {loading ? <LoaderCircle className="search-select-spinner" size={16} aria-hidden="true" /> : (
          <ChevronDown className="search-select-chevron" size={16} aria-hidden="true" />
        )}
      </div>
      {selected && (
        <span className="search-select-selected"><Check size={14} /> Selected</span>
      )}
      {open && (
        <div className="search-select-menu" id={listId} role="listbox" aria-label={`${label} options`}>
          {loading ? (
            <p className="search-select-message" role="status">Searching…</p>
          ) : error ? (
            <div className="search-select-message search-select-error" role="alert">
              <span id={`${id}-error`}>{error}</span>
              <button type="button" onClick={() => { setLoading(true); setRetryCount((count) => count + 1); }}>Retry</button>
            </div>
          ) : options.length === 0 ? (
            <p className="search-select-message">{emptyMessage}</p>
          ) : options.map((option, index) => (
            <div
              key={option.id}
              id={`${listId}-${index}`}
              role="option"
              aria-selected={Boolean(selected && selected.id === option.id)}
              className={`search-select-option${index === activeIndex ? " is-active" : ""}`}
              onMouseDown={(event) => event.preventDefault()}
              onMouseEnter={() => setActiveIndex(index)}
              onClick={() => chooseOption(option)}
            >
              <span className="search-select-option-main">
                <strong>{getLabel(option)}</strong>
                {getDescription(option) && <small>{getDescription(option)}</small>}
              </span>
              {selected?.id === option.id && <Check size={16} aria-hidden="true" />}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default SearchSelect;
