import { Mark, mergeAttributes } from "@tiptap/core";

const fontSize = Mark.create({
  name: "fontSize",
  addAttributes() {
    return {
      size: {
        default: null,
        parseHTML: (element) => {
          const match = element.style.fontSize.match(/^(\d+(?:\.\d+)?)px$/);
          const size = match ? Number(match[1]) : null;
          return size !== null && size >= 1 && size <= 96 ? size : null;
        },
        renderHTML: (attributes) =>
          attributes.size ? { style: `font-size: ${attributes.size}px` } : {},
      },
    };
  },
  parseHTML() {
    return [{ tag: 'span[style*="font-size"]' }];
  },
  renderHTML({ HTMLAttributes }) {
    return ["span", mergeAttributes(HTMLAttributes), 0];
  },
});

export default fontSize;
