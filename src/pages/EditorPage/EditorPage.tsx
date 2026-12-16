import { useCallback, useRef, useState } from "react";
import type { ChangeEvent } from "react";
import type { Presentation } from "../../shared/types/presentation";
import type { Slide } from "../../shared/types/slide";
import type { EditorView } from "../../editor";
import {
  dispatch,
  getState,
  setActiveSlideId,
  setImageStatus,
  setPreviewSlideIndex,
  setSelectedTextId,
  setSlideMenu,
} from "../../editor";
import { downloadPresentation, insertSlideAt } from "../../features/presentation";
import {
  type ImageTarget,
  insertImage,
  insertText,
  readImageFile,
  SlideProperties,
} from "../../features/slide";
import { replaceSlide, updatePresentationName } from "../../shared/lib/presentation";
import { duplicateSlide, removeSlides } from "../../shared/lib/slide";
import { Button } from "../../shared/ui/Button";
import { SlideList, SlideContextMenu } from "../../widgets/SlideList";
import { Toolbar } from "../../widgets/Toolbar";
import { Workspace } from "../../widgets/Workspace";
import styles from "./EditorPage.module.css";

type EditorPageProps = {
  presentation: Presentation;
  view: EditorView;
};

function EditorPage({ presentation, view }: EditorPageProps) {
  const { activeSlideId, selectedTextId, slideMenu: menu, imageStatus } = view;
  const [hasSelection, setHasSelection] = useState(false);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const imageTarget = useRef<ImageTarget>("object");

  const activeIndex = presentation.slides.findIndex(
    (slide) => slide.id === activeSlideId,
  );
  const activeSlide = presentation.slides[activeIndex];
  const selected = activeSlide?.objects.find((object) => object.id === selectedTextId);
  const selectedText = selected?.type === "TextObject" ? selected : undefined;
  const menuIndex = menu
    ? presentation.slides.findIndex((slide) => slide.id === menu.slideId)
    : -1;

  function handleSlideChange(slide: Slide) {
    dispatch(replaceSlide, slide);
  }

  function handleAddText() {
    if (activeSlide) handleSlideChange(insertText(activeSlide));
  }

  function handleNavigate(index: number) {
    const target = presentation.slides[index];
    if (target) setActiveSlideId(target.id);
  }

  const chooseImage = useCallback((target: ImageTarget) => {
    setSelectedTextId(null);
    imageTarget.current = target;
    imageInputRef.current?.click();
  }, []);

  const handleImageChange = useCallback(
    async (event: ChangeEvent<HTMLInputElement>) => {
      const input = event.currentTarget;
      const file = input.files?.[0];
      const target = imageTarget.current;
      input.value = "";
      if (!file || activeSlideId === null) return;

      setImageStatus("loading");
      try {
        const image = await readImageFile(file);
        dispatch(insertImage, { slideId: activeSlideId, image, target });
        setImageStatus("idle");
      } catch {
        setImageStatus("error");
      }
    },
    [activeSlideId],
  );

  function handleSave(): void {
    setSelectedTextId(null);
    const updated = getState();
    if (updated) downloadPresentation(updated);
  }

  function handleAddSlide(afterId: string | null): void {
    const index = presentation.slides.findIndex(
      (slide) => slide.id === afterId,
    );
    const insertIndex = index === -1 ? presentation.slides.length : index + 1;
    dispatch(insertSlideAt, insertIndex, (updated) => {
      return updated.slides[insertIndex]?.id ?? null;
    });
  }

  function handleDuplicateSlide(index: number): void {
    const target = presentation.slides[index];
    if (!target) return;
    dispatch(duplicateSlide, target.id, (updated) => {
      return updated.slides[index + 1]?.id ?? activeSlideId;
    });
  }

  function handleDeleteSlide(index: number): void {
    const target = presentation.slides[index];
    if (!target) return;
    dispatch(removeSlides, [target.id], (updated) => {
      if (target.id !== activeSlideId) {
        return activeSlideId;
      }
      return (
        updated.slides[index]?.id ??
        updated.slides[index - 1]?.id ??
        null
      );
    });
  }

  return (
    <div className={styles.appContainer}>
      <Toolbar
        name={presentation.name}
        slideIndex={activeIndex}
        slideCount={presentation.slides.length}
        loadingImage={imageStatus === "loading"}
        onNameChange={(name) => dispatch(updatePresentationName, name)}
        onAddSlide={() => handleAddSlide(activeSlideId)}
        onDuplicateSlide={() => handleDuplicateSlide(activeIndex)}
        onDeleteSlide={() => handleDeleteSlide(activeIndex)}
        onNavigate={handleNavigate}
        onAddText={handleAddText}
        onAddImage={() => chooseImage("object")}
        onSave={handleSave}
        onPreview={setPreviewSlideIndex}
      >
        {activeSlide && (
          <SlideProperties
            slide={activeSlide}
            selectedText={selectedText}
            hasSelection={hasSelection}
            onAddText={handleAddText}
            onAddImage={() => chooseImage("object")}
            onAddBackgroundImage={() => chooseImage("background")}
            loadingImage={imageStatus === "loading"}
            onSlideChange={handleSlideChange}
          />
        )}
      </Toolbar>
      <input
        ref={imageInputRef}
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
      <div className={styles.mainArea}>
        <SlideList
          presentation={presentation}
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
          onSelectionChange={setHasSelection}
          onSlideChange={handleSlideChange}
        />
      </div>
      {menu && menuIndex !== -1 && (
        <SlideContextMenu
          key={menu.slideId}
          x={menu.x}
          y={menu.y}
          slideNumber={menuIndex + 1}
          onAdd={() => handleAddSlide(menu.slideId)}
          onDuplicate={() => handleDuplicateSlide(menuIndex)}
          onDelete={() => handleDeleteSlide(menuIndex)}
          onClose={() => setSlideMenu(null)}
        />
      )}
    </div>
  );
}

export { EditorPage };
