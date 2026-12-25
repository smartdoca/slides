import * as Y from "yjs";
import type { PresentationDocument } from "./types";
export class InvalidSlideState extends Error {}
function invalid(message: string): never {
  throw new InvalidSlideState(message);
}
/** Inspect hidden and unordered raw entries before projection. */
export function validateRawPresentation(
  doc: Y.Doc,
  checkRaw: (value: unknown) => void,
) {
  for (const key of doc.share.keys())
    if (key !== "presentation") invalid("未知演示文稿通道");
  const root = doc.getMap("presentation");
  for (const [key, name] of root.entries()) {
    if (!key.startsWith("section:")) continue;
    const sectionId = key.slice(8);
    if (
      !sectionId ||
      sectionId.length > 200 ||
      ["__proto__", "constructor", "prototype"].includes(sectionId) ||
      typeof name !== "string" ||
      !name.trim() ||
      name.length > 200
    )
      invalid("幻灯片分组无效");
  }
  for (const k of root.keys())
    if (
      ![
        "id",
        "schemaVersion",
        "title",
        "size",
        "slideOrder",
        "slides",
        "assets",
      ].includes(k) &&
      !k.startsWith("section:")
    )
      invalid("未知演示文稿属性");
  // Check raw state too, including tombstones. Never mutate persisted state to repair an invalid update.
  checkRaw(root.toJSON());
  const slides = root.get("slides");
  if (
    !(slides instanceof Y.Map) ||
    !(root.get("slideOrder") instanceof Y.Array)
  )
    invalid("幻灯片结构无效");
  slides.forEach((slide: any) => {
    if (
      !(slide instanceof Y.Map) ||
      !(slide.get("elements") instanceof Y.Map) ||
      !(slide.get("elementOrder") instanceof Y.Array)
    )
      invalid("幻灯片结构无效");
    if (slide.has("hidden") && typeof slide.get("hidden") !== "boolean")
      invalid("幻灯片隐藏状态无效");
    if (
      slide.has("sectionId") &&
      (typeof slide.get("sectionId") !== "string" ||
        !slide.get("sectionId") ||
        slide.get("sectionId").length > 200)
    )
      invalid("幻灯片分组无效");
    for (const k of slide.keys())
      if (
        ![
          "id",
          "name",
          "background",
          "notes",
          "elementOrder",
          "elements",
          "deleted",
          "hidden",
          "sectionId",
        ].includes(k)
      )
        invalid("未知幻灯片属性");
    slide.get("elements").forEach((el: any) => {
      if (!(el instanceof Y.Map)) invalid("元素结构无效");
      for (const k of el.keys())
        if (
          !k.startsWith("table-op:") &&
          ![
            "id",
            "type",
            "name",
            "transform",
            "opacity",
            "visible",
            "locked",
            "groupId",
            "animation",
            "deleted",
            "text",
            "fill",
            "background",
            "verticalAlign",
            "padding",
            "paddingInsets",
            "shape",
            "stroke",
            "strokeWidth",
            "assetId",
            "alt",
            "crop",
            "arrow",
            "cells",
            "cellStyles",
            "merges",
            "columnWidths",
            "rowHeights",
            "headerFill",
            "chartType",
            "labels",
            "values",
            "color",
            "series",
            "stacking",
            "curve",
            "title",
            "showLegend",
            "showLabels",
          ].includes(k)
        )
          invalid("未知幻灯片元素属性");
    });
  });
}
export function presentationPlainText(value: PresentationDocument) {
  return value.slideOrder
    .map((s) =>
      [
        value.slides[s]!.notes ?? "",
        ...value.slides[s]!.elementOrder.map((e) => {
          const el = value.slides[s]!.elements[e]!;
          return el.type === "text"
            ? el.paragraphs
                .map((p) => p.children.map((c) => c.text).join(""))
                .join("\n")
            : el.type === "table"
              ? el.cells.flat().join(" ")
              : "";
        }),
      ].join("\n"),
    )
    .join("\n");
}
