/**
 * Share a single editor-module download between capture's intent preload and
 * the eventual editor entry. A speculative failure must not poison a retry.
 */
export function createEditorEntryLoader<T>(importEditor: () => Promise<T>) {
  let ready: T | null = null;
  let pending: Promise<T> | null = null;

  return {
    load(): Promise<T> {
      if (!pending) {
        pending = importEditor().then(
          (editor) => {
            ready = editor;
            return editor;
          },
          (error: unknown) => {
            pending = null;
            throw error;
          },
        );
      }
      return pending;
    },
    peek: () => ready,
  };
}
