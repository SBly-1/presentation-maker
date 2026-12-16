import { setPreviewSlideIndex } from "../editor";
import type { EditorView } from "../view/editorView";
import { usePdfExport } from "../hooks/usePdfExport";
import { EditorPage } from "../pages/EditorPage";
import type { Presentation } from "../domain/types/presentation";
import { PreviewOverlay } from "../widgets/PreviewOverlay";
import "./App.module.css";

type AppProps = {
  presentation: Presentation;
  view: EditorView;
};

function App({ presentation, view }: AppProps) {
  const pdfExport = usePdfExport();
  if (view.previewSlideIndex !== null) {
    return (
      <PreviewOverlay
        presentation={presentation}
        slideIndex={view.previewSlideIndex}
        onNavigate={setPreviewSlideIndex}
        onClose={() => setPreviewSlideIndex(null)}
      />
    );
  }

  return <EditorPage presentation={presentation} view={view} pdfExport={pdfExport} />;
}

export { App };
