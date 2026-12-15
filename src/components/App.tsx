import type { ChangeEvent } from "react";
import type { Presentation } from "../types/presentation";
import type { Slide } from "../types/slide";
import type { EditorView } from "../editor";
import {
  dispatch,
  getState,
  setActiveSlideId,
  setImageStatus,
  setPreviewSlideIndex,
  setSelectedTextId,
  setSlideMenu,
} from "../editor";
import { addImageObject, addTextObject } from "../functions/objects";
import { replaceSlide, updatePresentationName } from "../functions/presentation";
import {
  addSlide,
  duplicateSlide,
  moveSlide,
  removeSlides,
} from "../functions/slide";
import { downloadPresentation, readImageFile } from "../presentationFiles";
import type { UploadedImage } from "../presentationFiles";
import { Toolbar } from "./Toolbar";
import { Button } from "./Button";
import { PreviewOverlay } from "./PreviewOverlay";
import { SlideList } from "./SlideList";
import { SlideProperties } from "./SlideProperties";
import { SlideContextMenu } from "./SlideContextMenu";
import { Workspace } from "./Workspace";
import { getImagePosition, getTextBoxPosition } from "./slideLayout";
import styles from "./App.module.css";

type AppProps = {
  presentation: Presentation;
  view: EditorView;
};

function insertImage(
  presentation: Presentation,
  { slideId, image }: { slideId: string; image: UploadedImage },
): Presentation {
  // Пока читался файл, пользователь мог изменить слайд или удалить его.
  const slide = presentation.slides.find((item) => item.id === slideId);
  if (!slide) return presentation;
  const { x, y, width, height } = getImagePosition(
    slide,
    image.width,
    image.height,
  );
  return replaceSlide(
    presentation,
    addImageObject(slide, image.imageUrl, x, y, width, height),
  );
}

function insertSlideAt(
  presentation: Presentation,
  index: number,
): Presentation {
  const updated = addSlide(presentation);
  const newSlide = updated.slides[updated.slides.length - 1];
  if (newSlide === undefined) {
    return updated;
  }
  return moveSlide(updated, newSlide.id, index);
}

function App({ presentation, view }: AppProps) {
  const {
    activeSlideId,
    selectedTextId,
    slideMenu: menu,
    previewSlideIndex,
    imageStatus,
  } = view;
  if (previewSlideIndex !== null) {
    return (
      <PreviewOverlay
        presentation={presentation}
        slideIndex={previewSlideIndex}
        onNavigate={setPreviewSlideIndex}
        onClose={() => setPreviewSlideIndex(null)}
      />
    );
  }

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
    if (!activeSlide) return;
    const { x, y, width, height } = getTextBoxPosition(activeSlide);
    handleSlideChange(
      addTextObject(activeSlide, "", x, y, width, height, "Arial", 20, "#333333"),
    );
  }

  function handleNavigate(index: number) {
    const target = presentation.slides[index];
    if (target) setActiveSlideId(target.id);
  }

  function chooseImage(): void {
    setSelectedTextId(null);
    document.getElementById("slide-image")?.click();
  }

  async function handleImageChange(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const file = input.files?.[0];
    input.value = "";
    if (!file || !activeSlide) return;

    setImageStatus("loading");
    try {
      const image = await readImageFile(file);
      dispatch(insertImage, { slideId: activeSlide.id, image });
      setImageStatus("idle");
    } catch {
      setImageStatus("error");
    }
  }

  function handleSave(): void {
    // Убираем незаполненный текстовый блок перед выгрузкой.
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
        onAddImage={chooseImage}
        onSave={handleSave}
        onPreview={setPreviewSlideIndex}
      >
        {activeSlide && (
          <SlideProperties
            slide={activeSlide}
            selectedText={selectedText}
            onAddText={handleAddText}
            onAddImage={chooseImage}
            loadingImage={imageStatus === "loading"}
            onSlideChange={handleSlideChange}
          />
        )}
      </Toolbar>
      <input
        hidden
        id="slide-image"
        type="file"
        accept="image/*"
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
          slide={activeSlide}
          selectedText={selectedText}
          onSelectText={setSelectedTextId}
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

export { App };
