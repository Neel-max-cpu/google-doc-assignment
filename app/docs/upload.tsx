"use client";
import { useState } from "react";
import { generateJSON } from "@tiptap/core";
import StarterKit from "@tiptap/starter-kit";
import { marked } from "marked";
import mammoth from "mammoth";
import { createDoc } from "../actions";

const escape = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");

export default function Upload() {
  const [error, setError] = useState("");
  async function onChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    const ext = file.name.split(".").pop()?.toLowerCase();
    if (!["txt", "md", "docx"].includes(ext ?? "")) return setError("Choose a .txt, .md or .docx file.");
    if (file.size > 2_000_000) return setError("Choose a file under 2 MB.");
    let html: string;
    try {
      if (ext === "docx") html = (await mammoth.convertToHtml({ arrayBuffer: await file.arrayBuffer() })).value;
      else if (ext === "md") html = await marked.parse(await file.text());
      else html = (await file.text()).split(/\r?\n/).map((l) => `<p>${escape(l)}</p>`).join("");
    } catch {
      return setError("That file couldn't be read. Try another one.");
    }
    await createDoc(file.name.replace(/\.[^.]+$/, ""), generateJSON(html, [StarterKit]));
  }
  return (
    <label className="button-secondary relative">
      <span aria-hidden="true">↑</span> Import file
      <input type="file" accept=".txt,.md,.docx" onChange={onChange} className="absolute inset-0 cursor-pointer opacity-0" aria-label="Import .txt, .md or .docx file (max 2 MB)" />
      {error && <span role="alert" className="absolute left-0 top-full z-10 mt-2 w-64 rounded-lg border border-red-200 bg-white p-2 text-xs text-red-700 shadow">{error}</span>}
    </label>
  );
}
