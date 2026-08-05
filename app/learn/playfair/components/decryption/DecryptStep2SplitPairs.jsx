"use client";

export default function DecryptStep2SplitPairs({
  ciphertext,
  pairs,
}) {
  const normalizedCiphertext =
    String(ciphertext || "")
      .toUpperCase()
      .replace(/J/g, "I")
      .replace(/[^A-Z]/g, "");

  return (
    <section className="rounded-3xl border border-violet-100 bg-white p-5 shadow-sm sm:p-7">
      <span className="text-xs font-black uppercase tracking-wider text-violet-700">
        Decryption Step 2
      </span>

      <h2 className="mb-0 mt-1 text-xl font-black text-slate-950">
        Split the ciphertext into pairs
      </h2>

      <p className="mb-0 mt-2 max-w-3xl text-sm leading-6 text-slate-500">
        Read the ciphertext from left to right and separate it
        into two-letter groups. Unlike plaintext preparation,
        repeated ciphertext letters are not separated using X.
      </p>

      <div className="mt-5 rounded-2xl bg-slate-50 p-4">
        <p className="mb-0 text-xs font-black uppercase tracking-wider text-slate-400">
          Ciphertext
        </p>

        <p className="mb-0 mt-2 break-all font-mono text-xl font-black tracking-[0.16em] text-slate-950">
          {normalizedCiphertext}
        </p>
      </div>

      <div className="mt-5 flex flex-wrap gap-3">
        {pairs.map((pair, index) => (
          <div
            key={`${pair.pair}-${index}`}
            className="min-w-24 rounded-2xl border border-violet-100 bg-violet-50 p-3 text-center"
          >
            <span className="block text-[10px] font-black uppercase tracking-wider text-violet-500">
              Pair {index + 1}
            </span>

            <span className="mt-1 block font-mono text-xl font-black tracking-widest text-slate-950">
              {pair.first}
              {pair.second}
            </span>
          </div>
        ))}
      </div>

      <div className="mt-5 rounded-2xl border border-amber-100 bg-amber-50 p-4">
        <p className="mb-0 text-xs font-black uppercase tracking-wider text-amber-700">
          Rule
        </p>

        <p className="mb-0 mt-2 text-sm leading-6 text-amber-900">
          Ciphertext length should normally be even because
          Playfair encryption always produces two-letter outputs.
        </p>
      </div>
    </section>
  );
}