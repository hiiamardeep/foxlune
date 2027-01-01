"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent } from "react";
import { Check, ChevronDown } from "lucide-react";

type Option = { value: string; label: string };
type Props = {
  label: string;
  hideLabel?: boolean;
  optional?: boolean;
  name?: string;
  options: (string | Option)[];
  placeholder?: string;
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  disabled?: boolean;
  required?: boolean;
};

export function Dropdown({
  label,
  hideLabel,
  optional,
  name,
  options,
  placeholder,
  value,
  defaultValue,
  onChange,
  disabled,
  required,
}: Props) {
  const id = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const search = useRef({ text: "", time: 0 });
  const [custom, setCustom] = useState(false);
  const [local, setLocal] = useState(defaultValue);
  const [active, highlight] = useState<number | null>(null);
  const [invalid, setInvalid] = useState(false);
  const items = options.map((o) => (typeof o === "string" ? { value: o, label: o } : o));
  const current = value ?? local ?? (placeholder ? "" : items[0]?.value);
  const selected = items.findIndex((o) => o.value === current);
  const open = active !== null && !disabled && items.length > 0;
  const index = Math.min(active ?? Math.max(0, selected), items.length - 1);

  // The select also supplies form values, validation and a fallback before hydration.
  useEffect(() => setCustom(typeof HTMLElement.prototype.showPopover === "function"), []);

  useLayoutEffect(() => {
    if (!open) return;
    const button = trigger.current!;
    const list = menu.current!;
    // Popovers stay above scrollable boards and modal drawers without losing their theme.
    list.showPopover();
    function position(event?: Event) {
      if (event?.target === list) return;
      const rect = button.getBoundingClientRect();
      const width = Math.min(Math.max(210, rect.width), document.documentElement.clientWidth - 16);
      const below = window.innerHeight - rect.bottom - 14;
      const above = rect.top - 14;
      if (
        rect.bottom < 0 ||
        rect.top > window.innerHeight ||
        rect.right < 0 ||
        rect.left > window.innerWidth
      ) {
        highlight(null);
        return;
      }
      list.style.width = width + "px";
      list.style.left =
        Math.max(8, Math.min(rect.left, document.documentElement.clientWidth - width - 8)) + "px";
      const flip = below < Math.min(300, list.scrollHeight + 2) && above > below;
      list.style.maxHeight = Math.min(300, flip ? above : below) + "px";
      list.style.top = (flip ? rect.top - 6 - list.offsetHeight : rect.bottom + 6) + "px";
    }
    function outside(event: PointerEvent) {
      if (!list.contains(event.target as Node) && !button.contains(event.target as Node)) highlight(null);
    }
    position();
    document.addEventListener("pointerdown", outside, true);
    window.addEventListener("resize", position);
    window.addEventListener("scroll", position, true);
    return () => {
      document.removeEventListener("pointerdown", outside, true);
      window.removeEventListener("resize", position);
      window.removeEventListener("scroll", position, true);
    };
  }, [open]);

  useLayoutEffect(() => {
    if (open) menu.current?.children[index]?.scrollIntoView({ block: "nearest" });
  }, [index, open]);

  function choose(next: string) {
    highlight(null);
    setInvalid(false);
    if (value === undefined) setLocal(next);
    if (current !== next) onChange?.(next);
  }
  function navigate(e: KeyboardEvent<HTMLButtonElement>) {
    if (e.ctrlKey || e.metaKey || e.nativeEvent.isComposing) return;
    const last = items.length - 1;
    switch (e.key) {
      case "Escape":
        if (!open) return;
        e.stopPropagation();
        highlight(null);
        break;
      case "Enter":
      case " ":
        if (open) choose(items[index].value);
        else highlight(index);
        break;
      case "ArrowDown":
      case "ArrowUp":
        highlight(open ? Math.max(0, Math.min(last, index + (e.key === "ArrowDown" ? 1 : -1))) : index);
        break;
      case "Home":
      case "End":
        highlight(e.key === "Home" ? 0 : last);
        break;
      default: {
        if (e.key.length !== 1 || e.altKey) return;
        const key = e.key.toLowerCase();
        const previous = e.timeStamp - search.current.time < 650 ? search.current.text : "";
        const text = previous === key ? key : previous + key;
        search.current = { text, time: e.timeStamp };
        const start = text.length > 1 ? index : (open ? index : selected) + 1;
        for (let i = 0; i < items.length; i++) {
          const next = (start + i) % items.length;
          if (items[next].label.toLowerCase().startsWith(text)) {
            highlight(next);
            break;
          }
        }
      }
    }
    e.preventDefault();
  }

  return (
    <div className="dropdown">
      <label id={id + "-label"} htmlFor={id} className={hideLabel ? "sr-only" : undefined}>
        {label}
        {optional && <small> (optional)</small>}
      </label>
      <select
        id={custom ? undefined : id}
        hidden={custom}
        name={name}
        disabled={disabled}
        required={required}
        value={current}
        onChange={(e) => choose(e.target.value)}
        onInvalid={(e) => {
          if (!custom) return;
          e.preventDefault();
          setInvalid(true);
          if (e.currentTarget.form?.querySelector(":invalid") === e.currentTarget) trigger.current?.focus();
        }}
      >
        {placeholder && (
          <option value="" disabled>
            {placeholder}
          </option>
        )}
        {items.map((o) => (
          <option value={o.value} key={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      {custom && (
        <button
          type="button"
          className="dropdown-trigger"
          ref={trigger}
          id={id}
          role="combobox"
          aria-labelledby={id + "-label"}
          aria-required={required}
          aria-invalid={invalid || undefined}
          aria-describedby={invalid ? id + "-error" : undefined}
          aria-expanded={open}
          aria-controls={open ? id + "-list" : undefined}
          aria-activedescendant={open ? id + "-" + index : undefined}
          disabled={disabled || !items.length}
          onClick={(e) => {
            e.currentTarget.focus({ preventScroll: true });
            highlight(open ? null : index);
          }}
          onKeyDown={navigate}
          onBlur={() => highlight(null)}
        >
          <span>{items[selected]?.label ?? placeholder}</span>
          <ChevronDown size={17} aria-hidden />
        </button>
      )}
      {invalid && (
        <span id={id + "-error"} className="dropdown-error" role="alert">
          {placeholder}.
        </span>
      )}
      {open && (
        <div
          ref={menu}
          popover="manual"
          id={id + "-list"}
          role="listbox"
          aria-labelledby={id + "-label"}
          className="dropdown-list"
          onMouseDown={(e) => e.preventDefault()}
        >
          {items.map((o, i) => (
            <div
              key={o.value}
              id={id + "-" + i}
              role="option"
              aria-selected={i === selected}
              data-active={i === index}
              onPointerMove={(e) => {
                if (e.pointerType === "mouse") highlight(i);
              }}
              onClick={() => choose(o.value)}
            >
              {o.label}
              {i === selected && <Check size={16} aria-hidden />}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
