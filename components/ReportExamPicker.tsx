"use client";

import { useState } from "react";

export type PickerExam = {
  id: string;
  title: string;
  subject: string;
  date: string | null; // YYYY-MM-DD
};

const monthLabel = (date: string | null) =>
  date
    ? new Date(`${date}T00:00:00Z`).toLocaleDateString("id-ID", { month: "long", year: "numeric", timeZone: "UTC" })
    : "Belum dijadwalkan";

// Pilih ujian yang masuk Laporan Orang Tua. Form GET biasa: pilihan tersimpan
// di URL (?exam=...&exam=...), jadi bisa di-refresh atau di-bookmark.
export default function ReportExamPicker({
  exams,
  initial,
}: {
  exams: PickerExam[]; // sudah urut dari tanggal terbaru
  initial: string[];
}) {
  const [picked, setPicked] = useState(() => new Set(initial));

  const groups: { label: string; exams: PickerExam[] }[] = [];
  for (const e of exams) {
    const label = monthLabel(e.date);
    const g = groups.find((x) => x.label === label);
    if (g) g.exams.push(e);
    else groups.push({ label, exams: [e] });
  }

  function set(ids: string[], on: boolean) {
    setPicked((prev) => {
      const next = new Set(prev);
      for (const id of ids) {
        if (on) next.add(id);
        else next.delete(id);
      }
      return next;
    });
  }

  return (
    <form method="get" className="mb-4 rounded-lg border border-gray-200 bg-white p-4 text-sm shadow-sm print:hidden">
      <p className="mb-3 font-medium">Pilih ujian yang masuk laporan</p>
      <div className="space-y-3">
        {groups.map((g) => {
          const ids = g.exams.map((e) => e.id);
          return (
            <fieldset key={g.label}>
              <label className="flex items-center gap-2 font-semibold text-gray-700">
                <input
                  type="checkbox"
                  checked={ids.every((id) => picked.has(id))}
                  onChange={(ev) => set(ids, ev.target.checked)}
                />
                {g.label}
              </label>
              <div className="ml-6 mt-1 grid gap-1 md:grid-cols-2">
                {g.exams.map((e) => (
                  <label key={e.id} className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      name="exam"
                      value={e.id}
                      checked={picked.has(e.id)}
                      onChange={(ev) => set([e.id], ev.target.checked)}
                    />
                    <span>
                      {e.title} <span className="text-gray-500">· {e.subject}</span>
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>
          );
        })}
      </div>
      <button
        type="submit"
        disabled={picked.size === 0}
        className="mt-4 rounded-md bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700 disabled:opacity-50"
      >
        Tampilkan laporan ({picked.size} ujian)
      </button>
    </form>
  );
}
