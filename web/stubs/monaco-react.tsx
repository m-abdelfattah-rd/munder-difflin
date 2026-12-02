// Web stub for @monaco-editor/react: the full editor needs the desktop build's
// memory budget; on the web the file viewer falls back to a read-only pane.
export default function Editor(props: { value?: string; defaultValue?: string; language?: string }) {
  return (
    <pre style={{ margin: 0, padding: 12, overflow: 'auto', height: '100%', fontSize: 12, lineHeight: 1.5 }}>
      {props.value ?? props.defaultValue ?? ''}
    </pre>
  );
}
export function DiffEditor(props: { original?: string; modified?: string }) {
  return (
    <pre style={{ margin: 0, padding: 12, overflow: 'auto', height: '100%', fontSize: 12 }}>
      {props.modified ?? props.original ?? ''}
    </pre>
  );
}
export const loader = { config: () => undefined, init: async () => ({}) };
export type OnMount = (...args: unknown[]) => void;
