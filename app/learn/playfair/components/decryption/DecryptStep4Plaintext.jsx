"use client";

export default function DecryptStep4Plaintext({
  keyword,
  ciphertext,
  transformedPairs,
  finalOutput,
  probablePlaintext,
}) {
  return (
    <section className="rounded-3xl border border-violet-200 bg-gradient-to-br from-violet-700 to-violet-950 p-5 text-white shadow-lg sm:p-7">
      <span className="text-xs font-black uppercase tracking-wider text-violet-200">
        Decryption Step 4
      </span>

      <h2 className="mb-0 mt-1 text-2xl font-black">
        Combine the plaintext pairs
      </h2>

      <p className="mb-0 mt-2 max-w-3xl text-sm leading-6 text-violet-100">
        Join all decrypted pair outputs in the same order.
        Afterward, inspect any X or Q that may have been inserted
        as filler during encryption.
      </p>

      <div className="mt-6 grid gap-3 lg:grid-cols-3">
        <div className="rounded-2xl bg-white/10 p-4">
          <p className="mb-0 text-[10px] font-black uppercase tracking-wider text-violet-200">
            Keyword
          </p>

          <p className="mb-0 mt-2 break-all font-mono text-base font-black tracking-wider">
            {String(keyword || "")
              .toUpperCase()
              .replace(/J/g, "I")
              .replace(/[^A-Z]/g, "")}
          </p>
        </div>

        <div className="rounded-2xl bg-white/10 p-4">
          <p className="mb-0 text-[10px] font-black uppercase tracking-wider text-violet-200">
            Ciphertext
          </p>

          <p className="mb-0 mt-2 break-all font-mono text-base font-black tracking-wider">
            {String(ciphertext || "")
              .toUpperCase()
              .replace(/J/g, "I")
              .replace(/[^A-Z]/g, "")}
          </p>
        </div>

        <div className="rounded-2xl bg-white/10 p-4">
          <p className="mb-0 text-[10px] font-black uppercase tracking-wider text-violet-200">
            Number of pairs
          </p>

          <p className="mb-0 mt-2 text-2xl font-black">
            {transformedPairs.length}
          </p>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap gap-2">
        {transformedPairs.map((pair, index) => (
          <div
            key={`${pair.output}-${index}`}
            className="rounded-xl bg-white px-3 py-2 text-center text-violet-900 shadow-sm"
          >
            <span className="block text-[9px] font-black uppercase tracking-wider text-slate-400">
              {pair.input}
            </span>

            <span className="block font-mono text-lg font-black tracking-widest">
              {pair.output}
            </span>
          </div>
        ))}
      </div>

      <div className="mt-6 rounded-2xl bg-white p-5 text-slate-950 shadow-sm">
        <p className="mb-0 text-xs font-black uppercase tracking-wider text-violet-700">
          Prepared plaintext
        </p>

        <p className="mb-0 mt-3 break-all font-mono text-2xl font-black tracking-[0.2em] sm:text-3xl">
          {finalOutput}
        </p>
      </div>

      {probablePlaintext &&
        probablePlaintext !== finalOutput && (
          <div className="mt-4 rounded-2xl border border-white/20 bg-white/10 p-4">
            <p className="mb-0 text-[10px] font-black uppercase tracking-wider text-violet-200">
              Probable original plaintext
            </p>

            <p className="mb-0 mt-2 font-mono text-xl font-black tracking-widest">
              {probablePlaintext}
            </p>

            <p className="mb-0 mt-2 text-xs leading-5 text-violet-100">
              X was removed only where it appeared to be a filler
              between repeated letters or at the end. A real X may
              also be part of the original plaintext.
            </p>
          </div>
        )}
    </section>
  );
}