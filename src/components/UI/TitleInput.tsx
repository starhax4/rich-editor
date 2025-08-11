import { useCallback, useEffect, useRef, useState, memo } from "react";
import { DEBOUNCE_DELAYS } from "../../constants/editor";

const TitleInput = memo(() => {
  const [docTitle, setDocTitle] = useState("Untitled Document");
  const [displayTitle, setDisplayTitle] = useState("Untitled Document");
  const inputRef = useRef<HTMLInputElement>(null);
  const debounceTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Debounced effect to update document title
  useEffect(() => {
    if (debounceTimeoutRef.current) {
      clearTimeout(debounceTimeoutRef.current);
    }

    debounceTimeoutRef.current = setTimeout(() => {
      document.title = docTitle.trim() || "Text Editor";
    }, DEBOUNCE_DELAYS.TITLE_UPDATE);

    return () => {
      if (debounceTimeoutRef.current) {
        clearTimeout(debounceTimeoutRef.current);
      }
    };
  }, [docTitle]);

  const handleValueChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>): void => {
      const newValue = e.target.value;
      setDisplayTitle(newValue);
      setDocTitle(newValue);
    },
    []
  );

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLInputElement>): void => {
      if (e.key === "Enter") {
        e.currentTarget.blur();
      }
      if (e.key === "Escape") {
        e.currentTarget.blur();
        // Optionally reset to original value on escape
        setDisplayTitle(docTitle);
      }
    },
    [docTitle]
  );

  const handleFocus = useCallback(
    (e: React.FocusEvent<HTMLInputElement>): void => {
      // Auto-select all text when input is focused
      e.target.select();
    },
    []
  );

  const handleBlur = useCallback((): void => {
    // Trim whitespace and ensure we have a valid title
    const trimmedTitle = displayTitle.trim();
    if (!trimmedTitle) {
      setDisplayTitle("Untitled Document");
      setDocTitle("Untitled Document");
    } else {
      setDisplayTitle(trimmedTitle);
      setDocTitle(trimmedTitle);
    }
  }, [displayTitle]);

  return (
    <input
      ref={inputRef}
      type="text"
      className="doc-title"
      id="doc-title"
      placeholder="Untitled Document"
      value={displayTitle}
      onChange={handleValueChange}
      onKeyDown={handleKeyDown}
      onFocus={handleFocus}
      onBlur={handleBlur}
      maxLength={100}
      autoComplete="off"
      spellCheck={false}
      aria-label="Document title"
    />
  );
});

TitleInput.displayName = "TitleInput";

export default TitleInput;
