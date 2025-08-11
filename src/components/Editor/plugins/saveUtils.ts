// Helper function to get saved content info
export const getSavedContentInfo = (storageKey = "lexical-editor-content") => {
  const content = localStorage.getItem(storageKey);
  const timestamp = localStorage.getItem(`${storageKey}-timestamp`);

  return {
    hasContent: !!content,
    timestamp: timestamp ? new Date(timestamp) : null,
    size: content ? content.length : 0,
  };
};

// Helper function to clear saved content
export const clearSavedContent = (storageKey = "lexical-editor-content") => {
  localStorage.removeItem(storageKey);
  localStorage.removeItem(`${storageKey}-timestamp`);
};
