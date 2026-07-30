import { executeAlgorithm } from "@/lib/crypto/index.js";

function normalize(result, payload) {
  const rawSteps = Array.isArray(result.steps) ? result.steps : [];
  const steps = rawSteps.map((step, index) => typeof step === "string"
    ? { title: `Step ${index + 1}`, description: step }
    : step);
  if (result.formula) steps.unshift({ title: "Formula", description: "Algorithm rule used for this operation.", formula: result.formula });
  if (result.matrix) steps.push({ title: "Key matrix", description: "Generated matrix for the selected key.", output: result.matrix.map((row) => row.join(" ")).join("\n") });
  if (result.grid) steps.push({ title: "Transformation grid", description: "Visual arrangement used by the transposition algorithm.", output: result.grid.map((row) => Array.isArray(row) ? row.join(" ") : row).join("\n") });
  return {
    algorithm: payload.algorithm,
    operation: payload.operation,
    output: result.output,
    steps,
    warning: ["caesar","multiplicative","affine","playfair","autokey","vigenere","railfence","columnar","des","rsa"].includes(payload.algorithm)
      ? "Educational implementation. Do not use this output to protect sensitive information."
      : "AES here is an educational JavaScript demonstration."
  };
}

export async function runCrypto(payload) {
  await Promise.resolve();
  const result = executeAlgorithm(payload.algorithm, payload.text, payload.key, payload.operation);
  return normalize(result, payload);
}

export async function askCryptoBot({ message, algorithm = "caesar" }) {
  return {
    reply: `Try ${algorithm.toUpperCase()} in the Lab. Enter a message, choose a key, and inspect each generated step. Your question was: ${message}`
  };
}

export async function checkBackend() { return true; }
