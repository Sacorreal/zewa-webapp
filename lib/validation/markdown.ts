const MARKDOWN_EXTENSIONS = [".md", ".markdown"];

/** Atributo `accept` para archivos Markdown (el navegador rara vez declara su tipo). */
export const MARKDOWN_ACCEPT_ATTRIBUTE = `${MARKDOWN_EXTENSIONS.join(",")},text/markdown`;

/** Validación de cortesía por extensión; el API comprueba que sea texto UTF-8. */
export const isMarkdownFile = (file: File): boolean => {
  const name = file.name.toLowerCase();
  return MARKDOWN_EXTENSIONS.some((extension) => name.endsWith(extension));
};
