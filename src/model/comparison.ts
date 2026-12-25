import type { PresentationDocument, SlideElement } from "./types";
type SurfaceTarget = { kind: "slide"; slideId: string; elementId?: string };
type SurfaceItem = {
  target: SurfaceTarget;
  label: string;
  value: string;
  page?: number;
  objectType?: string;
  position?: [unknown, unknown];
  // Position is relative to siblings present on both sides.
  parent?: string;
  properties: unknown;
};

type SurfaceIndex = Map<string, SurfaceItem>;
function appendItem(
  index: SurfaceIndex,
  id: string[],
  item: SurfaceItem,
  limit: number,
) {
  if (index.size >= limit) throw Error("Snapshot comparison limit");
  const key = JSON.stringify(id);
  if (index.has(key)) throw Error("Duplicate snapshot item");
  index.set(key, item);
}

function elementValue(element: SlideElement) {
  switch (element.type) {
    case "text":
      return element.paragraphs
        .map((p) => p.children.map((leaf) => leaf.text).join(""))
        .join("\n");
    case "table":
      return element.cells.map((row) => row.join(" | ")).join("\n");
    case "chart":
      return [element.title, ...element.values].join(" ");
    case "image":
      return element.alt ?? "";
    case "shape":
      return element.shape;
    case "line":
      return element.stroke;
  }
}

export function slideIndex(deck: PresentationDocument, limit = Infinity) {
  const index: SurfaceIndex = new Map();
  const add = (map: SurfaceIndex, id: string[], item: SurfaceItem) =>
    appendItem(map, id, item, limit);
  deck.slideOrder.forEach((slideId, i) => {
    const { elements, elementOrder, ...slide } = deck.slides[slideId]!;
    const page = i + 1;
    add(index, [slideId], {
      target: { kind: "slide", slideId },
      parent: "deck",
      page,
      label: slide.name ?? "",
      value: slide.notes ?? "",
      properties: slide,
    });
    elementOrder.forEach((elementId, j) => {
      const element = elements[elementId]!;
      add(index, [slideId, elementId], {
        target: { kind: "slide", slideId, elementId },
        parent: slideId,
        page,
        objectType: element.type,
        label: element.name ? `#${j + 1} · ${element.name}` : `#${j + 1}`,
        position: [element.transform.x, element.transform.y],
        value: elementValue(element),
        properties: element,
      });
    });
  });
  return index;
}
