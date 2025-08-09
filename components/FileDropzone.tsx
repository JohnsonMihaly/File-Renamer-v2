"use client";
import { useState } from "react";

export function FileDropzone() {
  const [dragOver, setDragOver] = useState(false);

  const onDrop = async (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragOver(false);
    const files = Array.from(e.dataTransfer.files);
    await upload(files);
  };

  const onInput = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;
    const files = Array.from(e.target.files);
    await upload(files);
  };

  async function upload(files: File[]) {
    const form = new FormData();
    for (const f of files) form.append("files", f);
    const res = await fetch("/api/upload", { method: "POST", body: form });
    if (!res.ok) {
      alert("Upload failed");
      return;
    }
    const data = await res.json();
    window.location.href = `/batch/${data.batchId}`;
  }

  return (
    <div
      onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
      onDragLeave={() => setDragOver(false)}
      onDrop={onDrop}
      className={`border-2 border-dashed rounded-lg p-12 text-center bg-white ${dragOver ? "border-blue-500" : "border-gray-300"}`}
      aria-label="Upload area"
    >
      <p className="text-gray-600">Drag and drop PDF or DOCX files here, or</p>
      <label className="inline-block mt-3 px-4 py-2 bg-blue-600 text-white rounded cursor-pointer" htmlFor="fileInput">
        Choose files
      </label>
      <input id="fileInput" type="file" multiple accept=".pdf,.doc,.docx" className="hidden" onChange={onInput} />
    </div>
  );
}
