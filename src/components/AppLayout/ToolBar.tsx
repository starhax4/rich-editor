import { useState, useRef, useEffect, useCallback } from "react";
import Button from "../UI/Button";
import { useLexicalComposerContext } from "@lexical/react/LexicalComposerContext";
import {
  FORMAT_TEXT_COMMAND,
  $getSelection,
  $isRangeSelection,
  $insertNodes,
} from "lexical";
import { $setBlocksType } from "@lexical/selection";
import {
  INSERT_UNORDERED_LIST_COMMAND,
  INSERT_ORDERED_LIST_COMMAND,
} from "@lexical/list";
import { TOGGLE_LINK_COMMAND } from "@lexical/link";
import { $createHeadingNode } from "@lexical/rich-text";
import { $createCodeNode } from "@lexical/code";
import {
  INSERT_TABLE_COMMAND,
  $createTableNodeWithDimensions,
} from "@lexical/table";
import { ImageUpload } from "../Editor/ImageUpload";
import { TABLE_CONSTRAINTS } from "../../constants/editor";

// Table Selector Component
interface TableSelectorProps {
  onSelectTable: (rows: number, columns: number) => void;
  onClose: () => void;
  buttonRef: React.RefObject<HTMLButtonElement | null>;
}

function TableSelector({
  onSelectTable,
  onClose,
  buttonRef,
}: TableSelectorProps) {
  const [hoveredCell, setHoveredCell] = useState({ rows: 0, columns: 0 });
  const maxRows = TABLE_CONSTRAINTS.MAX_ROWS;
  const maxColumns = TABLE_CONSTRAINTS.MAX_COLUMNS;

  const handleCellHover = useCallback((row: number, col: number) => {
    setHoveredCell({ rows: row + 1, columns: col + 1 });
  }, []);

  const handleCellClick = useCallback(
    (row: number, col: number) => {
      onSelectTable(row + 1, col + 1);
    },
    [onSelectTable]
  );

  // Position the selector below the table button
  const getPosition = () => {
    if (buttonRef.current) {
      const rect = buttonRef.current.getBoundingClientRect();
      return {
        top: rect.bottom + 8,
        left: rect.left,
      };
    }
    return { top: 0, left: 0 };
  };

  const position = getPosition();

  return (
    <>
      <div
        className="table-selector-overlay"
        onClick={onClose}
      />
      <div
        className="table-selector"
        style={{
          position: "fixed",
          top: position.top,
          left: position.left,
          zIndex: 1001, // Higher than overlay
        }}
      >
        <div className="table-selector-header">
          <span>
            {hoveredCell.rows > 0 && hoveredCell.columns > 0
              ? `${hoveredCell.rows} × ${hoveredCell.columns} Table`
              : "Select table size"}
          </span>
        </div>
        <div className="table-selector-grid">
          {Array.from({ length: maxRows }, (_, row) => (
            <div
              key={row}
              className="table-selector-row"
            >
              {Array.from({ length: maxColumns }, (_, col) => (
                <div
                  key={`${row}-${col}`}
                  className={`table-selector-cell ${
                    row < hoveredCell.rows && col < hoveredCell.columns
                      ? "highlighted"
                      : ""
                  }`}
                  onMouseEnter={() => handleCellHover(row, col)}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    handleCellClick(row, col);
                  }}
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    handleCellClick(row, col);
                  }}
                />
              ))}
            </div>
          ))}
        </div>
      </div>
    </>
  );
}

export default function Toolbar() {
  const [editor] = useLexicalComposerContext();
  const [showImageUpload, setShowImageUpload] = useState(false);
  const [showTableSelector, setShowTableSelector] = useState(false);
  const tableButtonRef = useRef<HTMLButtonElement>(null);

  // Close table selector when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Element;

      // Check if click is on a table selector cell
      if (target.classList.contains("table-selector-cell")) {
        return;
      }

      // Check if click is inside table selector
      if (target.closest(".table-selector")) {
        return;
      }

      if (
        tableButtonRef.current &&
        !tableButtonRef.current.contains(event.target as Node)
      ) {
        setShowTableSelector(false);
      }
    };

    if (showTableSelector) {
      document.addEventListener("mousedown", handleClickOutside);
      return () => {
        document.removeEventListener("mousedown", handleClickOutside);
      };
    }
  }, [showTableSelector]);

  const insertTable = (rows: number, columns: number) => {
    editor.update(() => {
      try {
        // Try creating table manually
        const tableNode = $createTableNodeWithDimensions(rows, columns, false);

        $insertNodes([tableNode]);
      } catch (error) {
        console.error("Error in table insertion:", error);

        // Fallback: try the command approach
        try {
          editor.dispatchCommand(INSERT_TABLE_COMMAND, {
            rows: rows.toString(),
            columns: columns.toString(),
          });
        } catch (cmdError) {
          console.error("Command fallback also failed:", cmdError);
        }
      }
    });

    setShowTableSelector(false);
  };

  const execCommand = (
    command: string,
    event?: React.MouseEvent<HTMLButtonElement>
  ) => {
    switch (command) {
      case "bold":
      case "italic":
      case "underline":
        editor.dispatchCommand(FORMAT_TEXT_COMMAND, command);
        break;
      case "h1":
      case "h2":
      case "h3":
        editor.update(() => {
          const selection = $getSelection();
          if ($isRangeSelection(selection)) {
            $setBlocksType(selection, () =>
              $createHeadingNode(command as "h1" | "h2" | "h3")
            );
          }
        });
        break;
      case "ul":
        editor.dispatchCommand(INSERT_UNORDERED_LIST_COMMAND, undefined);
        break;
      case "ol":
        editor.dispatchCommand(INSERT_ORDERED_LIST_COMMAND, undefined);
        break;
      case "link":
        const url = prompt("Enter URL:");
        if (url) {
          editor.dispatchCommand(TOGGLE_LINK_COMMAND, url);
        }
        break;
      case "codeblock":
        editor.update(() => {
          const selection = $getSelection();
          if ($isRangeSelection(selection)) {
            $setBlocksType(selection, () => $createCodeNode());
          }
        });
        break;
      case "table":
        if (event) {
          event.preventDefault();
          event.stopPropagation();
        }
        setShowTableSelector(!showTableSelector);
        break;
      case "image":
        setShowImageUpload(true);
        break;
      case "print":
        window.print();
        break;
      case "save":
        // Use the globally exposed save function from SavePlugin
        if ((window as any).saveEditorContent) {
          (window as any).saveEditorContent();
        } else {
          console.warn("Save function not available");
        }
        break;
      default:
        console.log("Unknown command:", command);
    }
  };

  const toolGroups = [
    // Text formatting
    [
      { label: <strong>B</strong>, command: "bold", title: "Bold (Ctrl+B)" },
      { label: <em>I</em>, command: "italic", title: "Italic (Ctrl+I)" },
      { label: <u>U</u>, command: "underline", title: "Underline (Ctrl+U)" },
    ],
    // Headings
    [
      { label: "H1", command: "h1", title: "Heading 1" },
      { label: "H2", command: "h2", title: "Heading 2" },
      { label: "H3", command: "h3", title: "Heading 3" },
    ],
    // Lists
    [
      { label: "• List", command: "ul", title: "Bullet List" },
      { label: "1. List", command: "ol", title: "Numbered List" },
    ],
    // Insert elements
    [
      { label: "🔗", command: "link", title: "Insert Link" },
      { label: "</>", command: "codeblock", title: "Code Block" },
      { label: "📷", command: "image", title: "Insert Image" },
      { label: "⊞", command: "table", title: "Insert Table" },
    ],
    // Actions
    [
      { label: "🖫", command: "save", title: "Save Document (Ctrl+S)" },
      { label: "🖶  Print", command: "print", title: "Print Document" },
    ],
  ];

  return (
    <>
      <div
        className="toolbar"
        id="toolbar"
      >
        {toolGroups.map((group, groupIdx) => (
          <div
            key={groupIdx}
            className="toolbar-group"
          >
            {group.map((tool, idx) => (
              <Button
                key={`${groupIdx}-${idx}`}
                ref={tool.command === "table" ? tableButtonRef : undefined}
                onClick={(e) => {
                  if (tool.command === "table") {
                    e?.preventDefault();
                    e?.stopPropagation();
                  }
                  execCommand(tool.command, e);
                }}
                title={tool.title}
                className={
                  tool.command === "table" && showTableSelector
                    ? "tool-btn active"
                    : "tool-btn"
                }
              >
                {tool.label}
              </Button>
            ))}
          </div>
        ))}
      </div>

      {showTableSelector && (
        <TableSelector
          onSelectTable={insertTable}
          onClose={() => setShowTableSelector(false)}
          buttonRef={tableButtonRef}
        />
      )}

      {showImageUpload && (
        <ImageUpload onClose={() => setShowImageUpload(false)} />
      )}
    </>
  );
}
