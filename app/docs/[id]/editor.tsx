"use client";
import { useRef, useState } from "react";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { saveDoc } from "../../actions";
import fontSize from "../../../lib/font-size";

export default function Editor({
  id,
  title,
  content,
}: {
  id: string;
  title: string;
  content: object;
}) {
  const [status, setStatus] = useState("Saved");
  const pending = useRef<{ title?: string; content?: object }>({});
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  function queue(patch: { title?: string; content?: object }) {
    Object.assign(pending.current, patch);
    setStatus("Saving…");
    clearTimeout(timer.current);
    timer.current = setTimeout(async () => {
      const body = pending.current;
      pending.current = {};
      try {
        await saveDoc(id, body);
        setStatus("Saved");
      } catch {
        pending.current = { ...body, ...pending.current };
        setStatus("Save failed. Keep typing to retry.");
      }
    }, 800);
  }
  const editor = useEditor({
    extensions: [StarterKit, fontSize],
    content,
    immediatelyRender: false,
    shouldRerenderOnTransaction: true,
    onUpdate: ({ editor }) => queue({ content: editor.getJSON() }),
  });
  if (!editor) return null;
  const c = () => editor.chain().focus();
  const tools = [
    ["Bold", "bold", () => c().toggleBold().run()],
    ["Italic", "italic", () => c().toggleItalic().run()],
    ["Underline", "underline", () => c().toggleUnderline().run()],
    ["Heading 1", "heading1", () => c().toggleHeading({ level: 1 }).run()],
    ["Heading 2", "heading2", () => c().toggleHeading({ level: 2 }).run()],
    ["Bullets", "bulletList", () => c().toggleBulletList().run()],
    ["Numbers", "orderedList", () => c().toggleOrderedList().run()],
  ] as const;
  const selectedSize = editor.getAttributes("fontSize").size;
  const sizeValue = selectedSize ? String(selectedSize) : "15";
  return (
    <div className="overflow-hidden rounded-xl border border-[#ecdfd7] bg-white shadow-[0_12px_42px_-30px_rgba(87,48,25,0.28)]">
      <div className="border-b border-[#eee2dc] bg-[#fffdfb] px-4 py-3 sm:px-6">
        <input
          aria-label="Title"
          defaultValue={title}
          maxLength={120}
          onChange={(e) =>
            e.target.value.trim() && queue({ title: e.target.value })
          }
          className="w-full border-0 bg-transparent text-xl font-semibold tracking-tight text-[#382820] outline-none placeholder:text-[#b4a39a]"
        />
      </div>
      <div className="flex flex-wrap items-center gap-1.5 border-b border-[#eee2dc] bg-[#fffaf7] px-3 py-2.5 sm:px-5">
        <label className="sr-only" htmlFor="text-size">Text size</label>
        <select
          id="text-size"
          aria-label="Text size"
          value={sizeValue}
          onChange={(event) => {
            const size = event.currentTarget.value;
            if (size === "default") c().unsetMark("fontSize").run();
            else c().setMark("fontSize", { size: Number(size) }).run();
          }}
          className="toolbar-size-select"
        >
          <option value="default">Default</option>
          {[8, 9, 10, 11, 12, 14, 15, 16, 18, 20, 24, 28, 32, 36, 48, 60, 72].map((size) => (
            <option key={size} value={size}>{size}</option>
          ))}
        </select>
        {tools.map(([label, activeKey, run]) => {
          const active =
            activeKey === "heading1"
              ? editor.isActive("heading", { level: 1 })
              : activeKey === "heading2"
                ? editor.isActive("heading", { level: 2 })
                : editor.isActive(activeKey);
          return (
            <button
              key={label}
              type="button"
              aria-pressed={active}
              onClick={run}
              className={
                active
                  ? "toolbar-button toolbar-button-active"
                  : "toolbar-button"
              }
            >
              {label}
            </button>
          );
        })}
        <span
          role="status"
          className="ml-auto flex items-center gap-1.5 px-2 text-xs text-[#6c8071]"
        >
          <span className="size-1.5 rounded-full bg-[#5b9970]" />
          {status}
        </span>
      </div>
      <EditorContent editor={editor} />
    </div>
  );
}
