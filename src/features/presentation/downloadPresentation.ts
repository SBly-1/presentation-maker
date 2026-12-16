import type { Presentation } from "../../shared/types/presentation";
import { savePresentation } from "../../shared/lib/presentation";
import { presentationFileName } from "./presentationFileName";

function downloadPresentation(presentation: Presentation): void {
  const file = new Blob([savePresentation(presentation)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(file);
  const link = document.createElement("a");
  link.download = presentationFileName(presentation.name, "json");
  link.href = url;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export { downloadPresentation };
