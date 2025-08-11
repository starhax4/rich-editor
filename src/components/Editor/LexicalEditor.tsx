import { LexicalComposer } from "@lexical/react/LexicalComposer";
import { RichTextPlugin } from "@lexical/react/LexicalRichTextPlugin";
import { ContentEditable } from "@lexical/react/LexicalContentEditable";
import { HistoryPlugin } from "@lexical/react/LexicalHistoryPlugin";
import { OnChangePlugin } from "@lexical/react/LexicalOnChangePlugin";
import { ListPlugin } from "@lexical/react/LexicalListPlugin";
import { LinkPlugin } from "@lexical/react/LexicalLinkPlugin";
import { TablePlugin } from "@lexical/react/LexicalTablePlugin";
import { HeadingNode } from "@lexical/rich-text";
import { ListNode, ListItemNode } from "@lexical/list";
import { CodeNode } from "@lexical/code";
import { TableNode, TableCellNode, TableRowNode } from "@lexical/table";
import { LexicalErrorBoundary } from "@lexical/react/LexicalErrorBoundary";
import { AutoFocusPlugin } from "@lexical/react/LexicalAutoFocusPlugin";
import { LinkNode } from "@lexical/link";
import { EditorState } from "lexical";
import { ImageNode } from "./nodes/ImageNode";
import { ImagePlugin } from "./plugins/ImagePlugin";
import { SavePlugin } from "./plugins/SavePlugin";

const theme = {
  paragraph: "editor-paragraph",
  text: {
    bold: "editor-bold",
    italic: "editor-italic",
    underline: "editor-underline",
  },
  heading: {
    h1: "editor-heading-h1",
    h2: "editor-heading-h2",
    h3: "editor-heading-h3",
  },
  list: {
    ul: "editor-ul",
    ol: "editor-ol",
    listitem: "editor-list-item",
  },
  link: "editor-link",
  code: "editor-code",
  table: "editor-table",
  tableCell: "editor-table-cell",
  tableCellHeader: "editor-table-cell-header",
  image: "editor-theme-image",
  codeHighlight: {
    atrule: "editor-code-atrule",
    attr: "editor-code-attr",
    boolean: "editor-code-boolean",
    builtin: "editor-code-builtin",
    cdata: "editor-code-cdata",
    char: "editor-code-char",
    class: "editor-code-class",
    "class-name": "editor-code-class-name",
    comment: "editor-code-comment",
    constant: "editor-code-constant",
    deleted: "editor-code-deleted",
    doctype: "editor-code-doctype",
    entity: "editor-code-entity",
    function: "editor-code-function",
    important: "editor-code-important",
    inserted: "editor-code-inserted",
    keyword: "editor-code-keyword",
    namespace: "editor-code-namespace",
    number: "editor-code-number",
    operator: "editor-code-operator",
    prolog: "editor-code-prolog",
    property: "editor-code-property",
    punctuation: "editor-code-punctuation",
    regex: "editor-code-regex",
    selector: "editor-code-selector",
    string: "editor-code-string",
    symbol: "editor-code-symbol",
    tag: "editor-code-tag",
    url: "editor-code-url",
    variable: "editor-code-variable",
  },
};

const initialConfig = {
  namespace: "LexicalTextEditor",
  theme,
  onError(error: Error) {
    console.error("Lexical Editor Error:", error);
  },
  nodes: [
    HeadingNode,
    ListNode,
    ListItemNode,
    CodeNode,
    TableNode,
    TableCellNode,
    TableRowNode,
    LinkNode,
    ImageNode,
  ],
};

export default function LexicalEditor({
  children,
}: {
  children?: React.ReactNode;
}) {
  const handleChange = (editorState: EditorState) => {
    editorState.read(() => {
      // Could implement auto-save or word count here
    });
  };

  const placeholder = (
    <div className="editor-placeholder">
      <p>Start writing your document...</p>
      <p>
        Use the toolbar above to format your text, add headings, lists, and
        more.
      </p>
    </div>
  );

  return (
    <LexicalComposer initialConfig={initialConfig}>
      {children}
      <div
        className="editor"
        id="editor"
      >
        <RichTextPlugin
          contentEditable={<ContentEditable className="editor-input" />}
          placeholder={placeholder}
          ErrorBoundary={LexicalErrorBoundary}
        />
        <HistoryPlugin />
        <OnChangePlugin onChange={handleChange} />
        <ListPlugin />
        <LinkPlugin />
        <TablePlugin
          hasCellMerge={true}
          hasCellBackgroundColor={true}
        />
        <ImagePlugin />
        <SavePlugin
          autoSave={false}
          autoSaveInterval={30000}
        />
        <AutoFocusPlugin />
      </div>
    </LexicalComposer>
  );
}
