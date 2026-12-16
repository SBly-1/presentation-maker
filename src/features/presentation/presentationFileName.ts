function presentationFileName(name: string, extension: "json" | "pdf"): string {
  const title = name.trim() || "Презентация";
  return title.replace(/[\\/:*?"<>|]/g, "_") + "." + extension;
}

export { presentationFileName };
