"use client";
import { useState } from "react";
import { generateJSON } from "@tiptap/core";
import StarterKit from "@tiptap/starter-kit";
import { marked } from "marked";
import mammoth from "mammoth";
import { createDoc } from "../actions";
import fontSize from "../../lib/font-size";

const escape = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
const maxFileSize = 2_000_000;

export default function Upload() {
  const [error, setError] = useState("");
  async function onChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    const ext = file.name.split(".").pop()?.toLowerCase();
    if (!["txt", "md", "docx"].includes(ext ?? "")) return setError("Choose a .txt, .md or .docx file.");
    if (file.size > maxFileSize) return setError("Choose a file under 2 MB.");
    let html: string;
    try {
      if (ext === "docx") html = (await mammoth.convertToHtml({ arrayBuffer: await file.arrayBuffer() })).value;
      else if (ext === "md") html = await marked.parse(await file.text());
      else html = (await file.text()).split(/\r?\n/).map((l) => `<p>${escape(l)}</p>`).join("");
    } catch {
      return setError("That file couldn't be read. Try another one.");
    }
    await createDoc(file.name.replace(/\.[^.]+$/, ""), generateJSON(html, [StarterKit, fontSize]));
  }
  return (
    <div className="flex flex-col items-start gap-1">
      <label className="button-secondary relative">
        <span aria-hidden="true">↑</span> Import file
        <input type="file" accept=".txt,.md,.docx" onChange={onChange} className="absolute inset-0 cursor-pointer opacity-0" aria-label="Import a .txt, .md or .docx file to create an editable document" />
      </label>
      <span className="text-[11px] leading-4 text-[#806f65]">.txt, .md, .docx · max 2 MB</span>
      {error && <span role="alert" className="max-w-64 text-xs text-red-700">{error}</span>}
    </div>
  );
}
