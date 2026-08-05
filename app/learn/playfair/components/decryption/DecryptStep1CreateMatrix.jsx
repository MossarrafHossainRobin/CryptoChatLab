"use client";

function normalizeKeyword(value) {
  return String(value || "")
    .toUpperCase()
    .replace(/J/g, "I")
    .replace(/[^A-Z]/g, "");
}

export default function DecryptStep1CreateMatrix({
  keyword,
  matrix,
}) {
  const cleanKeyword =
    normalizeKeyword(keyword);

  return (
    <section className="rounded-3xl border border-violet-100 bg-white p-5 shadow-sm sm:p-7">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
        <div>
          <span className="text-xs font-black uppercase tracking-wider text-violet-700">
            Decryption Step 1
          </span>

          <h2 className="mb-0 mt-1 text-xl font-black text-slate-950">
            Recreate the 5×5 key matrix
          </h2>

          <p className="mb-0 mt-2 max-w-3xl text-sm leading-6 text-slate-500">
            Decryption must use the same keyword and the same
            matrix that were used during encryption. Repeated
            keyword letters are removed, and I and J share one cell.
          </p>
        </div>

        <span className="w-fit rounded-xl bg-violet-50 px-3 py-2 font-mono text-sm font-black text-violet-800">
          Key: {cleanKeyword}
        </span>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[auto_1fr] lg:items-center">
        <div className="mx-auto grid grid-cols-5 overflow-hidden rounded-2xl border-2 border-violet-700 bg-white shadow-sm lg:mx-0">
          {matrix.flatMap((row, rowIndex) =>
            row.map((character, columnIndex) => (
              <div
                key={`${rowIndex}-${columnIndex}-${character}`}
                className="flex h-14 w-14 items-center justify-center border-b border-r border-violet-100 font-mono text-lg font-black text-slate-950 sm:h-16 sm:w-16"
              >
                {character === "I"
                  ? "I/J"
                  : character}
              </div>
            ))
          )}
        </div>

        <div className="space-y-3">
          <div className="rounded-2xl bg-slate-50 p-4">
            <p className="mb-0 text-xs font-black uppercase tracking-wider text-slate-400">
              Important
            </p>

            <p className="mb-0 mt-2 text-sm leading-6 text-slate-700">
              A ciphertext cannot be decrypted correctly with a
              different keyword or a different matrix.
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-2xl bg-violet-50 p-4">
              <p className="mb-0 text-xs font-black text-violet-700">
                Matrix
              </p>
              <p className="mb-0 mt-2 text-lg font-black">
                5 × 5
              </p>
            </div>

            <div className="rounded-2xl bg-violet-50 p-4">
              <p className="mb-0 text-xs font-black text-violet-700">
                Letters
              </p>
              <p className="mb-0 mt-2 text-lg font-black">
                25
              </p>
            </div>

            <div className="rounded-2xl bg-violet-50 p-4">
              <p className="mb-0 text-xs font-black text-violet-700">
                Combined
              </p>
              <p className="mb-0 mt-2 text-lg font-black">
                I / J
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}