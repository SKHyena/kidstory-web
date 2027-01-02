/**
 * 가이드 글(MDX)을 변환할 때 목차와 읽는 시간을 함께 뽑는 remark 플러그인. `next.config.ts` 에서 쓴다.
 *
 * - `##` 제목마다 앵커 id 를 붙인다. 앞의 번호(`1. `)는 id 에서 뺀다.
 * - 글마다 `export const outline = { sections: [{ id, text }], minutes }` 를 더한다.
 *
 * 목차와 본문 제목이 같은 자리에서 만들어지므로 둘은 항상 맞고, 글쓴이는 본문만 쓰면 된다.
 */
export default function remarkGuideOutline() {
  return (tree) => {
    const sections = [];
    const used = new Set();
    let letters = 0;

    for (const node of tree.children) {
      if (node.type === "yaml" || node.type === "mdxjsEsm") continue;
      letters += textOf(node).replace(/[^\p{L}\p{N}]/gu, "").length;
      if (node.type !== "heading" || node.depth !== 2) continue;

      const text = textOf(node).trim();
      let id = headingId(text);
      // 같은 제목이 두 번 나와도 id 는 겹치지 않게 한다.
      for (let n = 2; used.has(id); n += 1) id = `${headingId(text)}-${n}`;
      used.add(id);
      node.data = { ...node.data, hProperties: { ...node.data?.hProperties, id } };
      sections.push({ id, text });
    }

    // 어른이 우리말 글을 읽는 속도를 분당 500자쯤으로 잡았다.
    const outline = { sections, minutes: Math.max(1, Math.round(letters / 500)) };
    tree.children.unshift({
      type: "mdxjsEsm",
      value: "",
      data: {
        estree: {
          type: "Program",
          sourceType: "module",
          body: [{
            type: "ExportNamedDeclaration",
            specifiers: [],
            source: null,
            declaration: {
              type: "VariableDeclaration",
              kind: "const",
              declarations: [{
                type: "VariableDeclarator",
                id: { type: "Identifier", name: "outline" },
                init: toEstree(outline),
              }],
            },
          }],
        },
      },
    });
  };
}

/** 예: `1. 사진으로 캐릭터 만들기` → `사진으로-캐릭터-만들기` */
function headingId(text) {
  return text
    .replace(/^\d+\.\s*/, "")
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s-]/gu, "")
    .replace(/\s+/g, "-");
}

/** 노드 안의 글자. 글 조각(`<Summary items=… />` 등)에 넘긴 글도 읽는 분량에 넣는다. */
function textOf(node) {
  if (node.type === "text" || node.type === "inlineCode") return node.value;
  let text = "";
  for (const attribute of node.attributes ?? []) {
    const value = attribute.value;
    if (typeof value === "string") text += value;
    else if (value && typeof value.value === "string") text += value.value;
  }
  for (const child of node.children ?? []) text += textOf(child);
  return text;
}

function toEstree(value) {
  if (Array.isArray(value)) return { type: "ArrayExpression", elements: value.map(toEstree) };
  if (value && typeof value === "object") {
    return {
      type: "ObjectExpression",
      properties: Object.entries(value).map(([name, item]) => ({
        type: "Property",
        kind: "init",
        method: false,
        shorthand: false,
        computed: false,
        key: { type: "Identifier", name },
        value: toEstree(item),
      })),
    };
  }
  return { type: "Literal", value };
}
