import LexicalEditor from "../Editor/LexicalEditor";
import Toolbar from "./ToolBar";

export default function EditorContainer() {
  return (
    <main className="editor-container">
      <LexicalEditor >
        <Toolbar/>
      </LexicalEditor>
    </main>
  );
}
