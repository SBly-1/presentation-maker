import { useState } from "react";
import type { Presentation } from "../../domain/types/presentation";
import { selectWorkspace } from "../../view/editorView";
import type { EditorView } from "../../view/editorView";
import {
  applyTextLayout,
  commitName,
  changeSlide,
  commitText,
  startTextInsertion,
  getState,
  setActiveSlideId,
  setImageStatus,
  setPreviewSlideIndex,
  setSelectedTextId,
  setSlideMenu,
} from "../../editor";
import { useHistoryUI } from "../../hooks/useHistoryUI";
import type { PdfExport } from "../../hooks/usePdfExport";
import { useImageUpload } from "../../hooks/useImageUpload";
import { useSlideActions } from "../../hooks/useSlideActions";
import { downloadPresentation } from "../../features/presentation";
import { SlideProperties } from "../../features/slide";
import { Button } from "../../shared/ui/Button";
import { SlideList, SlideContextMenu } from "../../widgets/SlideList";
import { Toolbar } from "../../widgets/Toolbar";
import { Workspace } from "../../widgets/Workspace";
import styles from "./EditorPage.module.css";

type EditorPageProps = {
  presentation: Presentation;
  view: EditorView;
  pdfExport: PdfExport;
};

function EditorPage({ presentation, view, pdfExport }: EditorPageProps) {
  const { activeSlideId, draftSlide, slideMenu: menu, imageStatus } = view;
  const { activeSlide, activeIndex, selectedText } = selectWorkspace(presentation, view);
  const { canUndo, canRedo, onUndo, onRedo } = useHistoryUI();
  const { inputRef, chooseImage, handleImageChange } = useImageUpload(activeSlideId);
  const slides = useSlideActions(presentation.slides, activeSlideId);
  const [hasSelection, setHasSelection] = useState(false);
  const menuIndex = menu
    ? presentation.slides.findIndex((slide) => slide.id === menu.slideId)
    : -1;

  function handleExportPdf() {
    const updated = getState();
    if (updated) pdfExport.exportToPdf(updated);
  }

  function handleSave(): void {
    setSelectedTextId(null);
    const updated = getState();
    if (updated) downloadPresentation(updated);
  }

  return (
    <div className={styles.appContainer}>
      <Toolbar
        name={presentation.name}
        slideIndex={activeIndex}
        slideCount={presentation.slides.length}
        canUndo={canUndo}
        canRedo={canRedo}
        onUndo={onUndo}
        onRedo={onRedo}
        loadingImage={imageStatus === "loading"}
        onNameCommit={commitName}
        onAddSlide={() => slides.add(activeIndex)}
        onDuplicateSlide={() => slides.duplicate(activeIndex)}
        onDeleteSlide={() => slides.remove(activeIndex)}
        onNavigate={slides.navigate}
        onAddText={startTextInsertion}
        onAddImage={() => chooseImage("object")}
        onSave={handleSave}
        exportingPdf={pdfExport.exportingPdf}
        onExportPdf={handleExportPdf}
        onPreview={setPreviewSlideIndex}
      >
        {activeSlide && (
          <SlideProperties
            slide={activeSlide}
            selectedText={selectedText}
            hasSelection={hasSelection}
            onAddText={startTextInsertion}
            onAddImage={() => chooseImage("object")}
            onAddBackgroundImage={() => chooseImage("background")}
            loadingImage={imageStatus === "loading"}
            onSlideChange={changeSlide}
          />
        )}
      </Toolbar>
      <input
        ref={inputRef}
        hidden
        id="slide-image"
        type="file"
        accept="image/*"
        disabled={!activeSlide || imageStatus === "loading"}
        onChange={handleImageChange}
      />
      {imageStatus === "error" && (
        <div role="alert" className={styles.error}>
          Не удалось открыть изображение. Выберите другой файл.
          <Button onClick={() => setImageStatus("idle")}>Закрыть</Button>
        </div>
      )}
      {pdfExport.error && (
        <div role="alert" className={styles.error}>
          Не удалось создать PDF. Проверьте изображения и повторите экспорт.
          <Button onClick={pdfExport.clearError}>Закрыть</Button>
        </div>
      )}
      <div className={styles.mainArea}>
        <SlideList
          slides={presentation.slides}
          draftSlide={draftSlide}
          activeSlideId={activeSlideId}
          onSelectSlide={setActiveSlideId}
          menuSlideId={menu?.slideId}
          onOpenMenu={(slideId, x, y) => setSlideMenu({ slideId, x, y })}
        />
        <Workspace
          key={activeSlideId}
          slide={activeSlide}
          selectedText={selectedText}
          onSelectText={setSelectedTextId}
          onTextCommit={commitText}
          onSelectionChange={setHasSelection}
          onSlideChange={changeSlide}
          onAutoResize={applyTextLayout}
        />
      </div>
      {menu && menuIndex !== -1 && (
        <SlideContextMenu
          key={menu.slideId}
          x={menu.x}
          y={menu.y}
          slideNumber={menuIndex + 1}
          onAdd={() => slides.add(menuIndex)}
          onDuplicate={() => slides.duplicate(menuIndex)}
          onDelete={() => slides.remove(menuIndex)}
          onClose={() => setSlideMenu(null)}
        />
      )}
    </div>
  );
}

export { EditorPage };
