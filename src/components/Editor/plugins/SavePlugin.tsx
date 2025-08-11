import { useLexicalComposerContext } from "@lexical/react/LexicalComposerContext";
import { useEffect, useCallback } from "react";
import { showToast } from "../../UI/toastUtils";

interface SavePluginProps {
  autoSave?: boolean;
  autoSaveInterval?: number; // in milliseconds
  storageKey?: string;
}

export function SavePlugin({
  autoSave = false,
  autoSaveInterval = 30000, // 30 seconds
  storageKey = "lexical-editor-content",
}: SavePluginProps) {
  const [editor] = useLexicalComposerContext();

  // Function to save editor content to localStorage
  const saveContent = useCallback(() => {
    editor.read(() => {
      const content = JSON.stringify(editor.getEditorState().toJSON());

      try {
        localStorage.setItem(storageKey, content);
        localStorage.setItem(
          `${storageKey}-timestamp`,
          new Date().toISOString()
        );
        console.log("Content saved successfully");

        // Show success toast
        showToast("Saved successfully", "success", 2000);

        // Dispatch a custom event to notify other components
        window.dispatchEvent(
          new CustomEvent("editor-saved", {
            detail: { timestamp: new Date().toISOString() },
          })
        );
      } catch (error) {
        console.error("Failed to save content:", error);
        showToast("Failed to save content", "error", 3000);
      }
    });
  }, [editor, storageKey]);

  // Function to load content from localStorage
  const loadContent = useCallback(() => {
    try {
      const savedContent = localStorage.getItem(storageKey);
      if (savedContent) {
        const editorState = editor.parseEditorState(savedContent);
        editor.setEditorState(editorState);
        console.log("Content loaded successfully");
        showToast("Previous content restored", "info", 2000);
        return true;
      }
    } catch (error) {
      console.error("Failed to load content:", error);
      showToast("Failed to load saved content", "error", 3000);
    }
    return false;
  }, [editor, storageKey]);

  // Keyboard shortcut for manual save (Ctrl+S / Cmd+S)
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key === "s") {
        event.preventDefault();
        saveContent();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [saveContent]);

  // Auto-save functionality
  useEffect(() => {
    if (!autoSave) return;

    const interval = setInterval(() => {
      saveContent();
    }, autoSaveInterval);

    return () => clearInterval(interval);
  }, [autoSave, autoSaveInterval, saveContent]);

  // Load saved content on mount
  useEffect(() => {
    loadContent();
  }, [loadContent]);

  // Expose save function globally for toolbar buttons
  useEffect(() => {
    (window as any).saveEditorContent = saveContent;
    (window as any).loadEditorContent = loadContent;

    return () => {
      delete (window as any).saveEditorContent;
      delete (window as any).loadEditorContent;
    };
  }, [saveContent, loadContent]);

  return null; // This plugin doesn't render anything
}
