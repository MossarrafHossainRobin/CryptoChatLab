"use client";

function getRuleStyle(rule) {
  if (rule === "same-row") {
    return {
      badge:
        "bg-cyan-50 text-cyan-700",
      border:
        "border-cyan-100",
    };
  }

  if (rule === "same-column") {
    return {
      badge:
        "bg-violet-50 text-violet-700",
      border:
        "border-violet-100",
    };
  }

  return {
    badge:
      "bg-green-50 text-green-700",
    border:
      "border-green-100",
  };
}

function MatrixPreview({
  matrix,
  pair,
}) {
  const inputLetters = new Set([
    pair.first,
    pair.second,
  ]);

  const outputLetters = new Set([
    pair.outputLetters?.first,
    pair.outputLetters?.second,
  ]);

  return (
    <div className="grid grid-cols-5 overflow-hidden rounded-xl border border-slate-200">
      {matrix.flatMap((row, rowIndex) =>
        row.map((character, columnIndex) => {
          const isInput =
            inputLetters.has(character);

          const isOutput =
            outputLetters.has(character);

          return (
            <div
              key={`${rowIndex}-${columnIndex}-${character}`}
              className={`flex h-10 w-10 items-center justify-center border-b border-r border-slate-100 font-mono text-xs font-black sm:h-11 sm:w-11 ${
                isInput
                  ? "bg-amber-200 text-amber-950"
                  : isOutput
                    ? "bg-violet-200 text-violet-950"
                    : "bg-white text-slate-600"
              }`}
            >
              {character}
            </div>
          );
        })
      )}
    </div>
  );
}

export default function DecryptStep3ApplyRules({
  matrix,
  transformedPairs,
}) {
  return (
    <section className="rounded-3xl border border-violet-100 bg-white p-5 shadow-sm sm:p-7">
      <span className="text-xs font-black uppercase tracking-wider text-violet-700">
        Decryption Step 3
      </span>

      <h2 className="mb-0 mt-1 text-xl font-black text-slate-950">
        Apply the reverse Playfair rules
      </h2>

      <p className="mb-0 mt-2 max-w-3xl text-sm leading-6 text-slate-500">
        Find both ciphertext letters in the matrix. Use left
        movement for the same row, upward movement for the same
        column, and exchange columns for the rectangle rule.
      </p>

      <div className="mt-5 grid gap-3 md:grid-cols-3">
        <div className="rounded-2xl bg-cyan-50 p-4">
          <p className="mb-0 text-xs font-black uppercase tracking-wider text-cyan-700">
            Same row
          </p>

          <p className="mb-0 mt-2 text-sm font-bold text-slate-800">
            Move one position left
          </p>
        </div>

        <div className="rounded-2xl bg-violet-50 p-4">
          <p className="mb-0 text-xs font-black uppercase tracking-wider text-violet-700">
            Same column
          </p>

          <p className="mb-0 mt-2 text-sm font-bold text-slate-800">
            Move one position upward
          </p>
        </div>

        <div className="rounded-2xl bg-green-50 p-4">
          <p className="mb-0 text-xs font-black uppercase tracking-wider text-green-700">
            Rectangle
          </p>

          <p className="mb-0 mt-2 text-sm font-bold text-slate-800">
            Keep rows and exchange columns
          </p>
        </div>
      </div>

      <div className="mt-6 space-y-4">
        {transformedPairs.map((pair, index) => {
          const style =
            getRuleStyle(pair.rule);

          return (
            <article
              key={`${pair.input}-${index}`}
              className={`rounded-2xl border ${style.border} p-4 sm:p-5`}
            >
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-violet-700 text-xs font-black text-white">
                    {index + 1}
                  </span>

                  <div>
                    <p className="mb-0 font-mono text-lg font-black tracking-widest text-slate-950">
                      {pair.input}

                      <span className="mx-3 text-slate-300">
                        →
                      </span>

                      <span className="text-violet-700">
                        {pair.output}
                      </span>
                    </p>

                    <p className="mb-0 mt-0.5 text-[11px] text-slate-400">
                      Ciphertext pair to plaintext pair
                    </p>
                  </div>
                </div>

                <span
                  className={`w-fit rounded-full px-3 py-1.5 text-[10px] font-black uppercase tracking-wider ${style.badge}`}
                >
                  {pair.ruleTitle}
                </span>
              </div>

              <div className="mt-5 grid gap-5 lg:grid-cols-[auto_1fr] lg:items-center">
                <MatrixPreview
                  matrix={matrix}
                  pair={pair}
                />

                <div>
                  <p className="mb-0 text-sm font-bold leading-6 text-slate-700">
                    {pair.explanation}
                  </p>

                  <div className="mt-3 grid gap-2 sm:grid-cols-2">
                    <div className="rounded-xl bg-slate-50 p-3">
                      <p className="mb-0 text-[9px] font-black uppercase tracking-wider text-slate-400">
                        First ciphertext letter
                      </p>

                      <p className="mb-0 mt-1 font-mono text-xs font-black">
                        {pair.first}: row{" "}
                        {pair.positions.first.row + 1},
                        column{" "}
                        {pair.positions.first.column + 1}
                      </p>
                    </div>

                    <div className="rounded-xl bg-slate-50 p-3">
                      <p className="mb-0 text-[9px] font-black uppercase tracking-wider text-slate-400">
                        Second ciphertext letter
                      </p>

                      <p className="mb-0 mt-1 font-mono text-xs font-black">
                        {pair.second}: row{" "}
                        {pair.positions.second.row + 1},
                        column{" "}
                        {pair.positions.second.column + 1}
                      </p>
                    </div>
                  </div>

                  <div className="mt-3 rounded-xl bg-violet-50 p-3">
                    <p className="mb-0 text-[9px] font-black uppercase tracking-wider text-violet-700">
                      Decrypted pair
                    </p>

                    <p className="mb-0 mt-1 font-mono text-lg font-black tracking-widest text-violet-900">
                      {pair.output}
                    </p>
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}