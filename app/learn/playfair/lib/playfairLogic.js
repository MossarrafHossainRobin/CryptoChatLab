const ALPHABET = "ABCDEFGHIKLMNOPQRSTUVWXYZ";

export function normalizeLetters(value) {
  return String(value || "")
    .toUpperCase()
    .replace(/J/g, "I")
    .replace(/[^A-Z]/g, "");
}

function removeDuplicates(value) {
  const result = [];
  const used = new Set();

  for (const character of value) {
    if (!used.has(character)) {
      used.add(character);
      result.push(character);
    }
  }

  return result;
}

export function createPlayfairMatrix(keyword) {
  const cleanKeyword = normalizeLetters(keyword);

  const characters = removeDuplicates(
    `${cleanKeyword}${ALPHABET}`
  );

  return Array.from(
    { length: 5 },
    (_, rowIndex) =>
      characters.slice(
        rowIndex * 5,
        rowIndex * 5 + 5
      )
  );
}

export function createPositionMap(matrix) {
  const positions = {};

  matrix.forEach((row, rowIndex) => {
    row.forEach((character, columnIndex) => {
      positions[character] = {
        row: rowIndex,
        column: columnIndex,
      };
    });
  });

  positions.J = positions.I;

  return positions;
}

function getFillerLetter(character) {
  return character === "X" ? "Q" : "X";
}

export function preparePlaintextPairs(value) {
  const text = normalizeLetters(value);
  const pairs = [];

  let index = 0;

  while (index < text.length) {
    const first = text[index];
    const second = text[index + 1];

    if (!second) {
      const filler = getFillerLetter(first);

      pairs.push({
        first,
        second: filler,
        pair: `${first}${filler}`,
        insertedFiller: true,
        reason:
          "One letter remained, so a filler was added.",
      });

      index += 1;
      continue;
    }

    if (first === second) {
      const filler = getFillerLetter(first);

      pairs.push({
        first,
        second: filler,
        pair: `${first}${filler}`,
        insertedFiller: true,
        reason:
          "Repeated letters were separated by a filler.",
      });

      index += 1;
      continue;
    }

    pairs.push({
      first,
      second,
      pair: `${first}${second}`,
      insertedFiller: false,
      reason: "Normal plaintext pair.",
    });

    index += 2;
  }

  return pairs;
}

export function prepareCiphertextPairs(value) {
  const text = normalizeLetters(value);
  const pairs = [];

  for (
    let index = 0;
    index < text.length;
    index += 2
  ) {
    const first = text[index];
    const second = text[index + 1] || "X";

    pairs.push({
      first,
      second,
      pair: `${first}${second}`,
      insertedFiller: !text[index + 1],
      reason: text[index + 1]
        ? "Ciphertext pair."
        : "X was added to complete the final pair.",
    });
  }

  return pairs;
}

export function transformPair({
  pair,
  matrix,
  positions,
  mode,
}) {
  const firstPosition = positions[pair.first];
  const secondPosition = positions[pair.second];

  if (!firstPosition || !secondPosition) {
    return {
      ...pair,
      input: pair.pair,
      output: "",
      outputLetters: {
        first: "",
        second: "",
      },
      positions: {
        first:
          firstPosition || {
            row: -1,
            column: -1,
          },
        second:
          secondPosition || {
            row: -1,
            column: -1,
          },
      },
      rule: "invalid",
      ruleTitle: "Invalid Pair",
      explanation:
        "The pair could not be found in the matrix.",
    };
  }

  const direction =
    mode === "encrypt" ? 1 : -1;

  let firstOutput = "";
  let secondOutput = "";
  let rule = "";
  let ruleTitle = "";
  let explanation = "";

  if (
    firstPosition.row ===
    secondPosition.row
  ) {
    rule = "same-row";
    ruleTitle = "Same Row";

    const firstColumn =
      (
        firstPosition.column +
        direction +
        5
      ) % 5;

    const secondColumn =
      (
        secondPosition.column +
        direction +
        5
      ) % 5;

    firstOutput =
      matrix[firstPosition.row][firstColumn];

    secondOutput =
      matrix[secondPosition.row][secondColumn];

    explanation =
      mode === "encrypt"
        ? "Move each letter one position to the right."
        : "Move each letter one position to the left.";
  } else if (
    firstPosition.column ===
    secondPosition.column
  ) {
    rule = "same-column";
    ruleTitle = "Same Column";

    const firstRow =
      (
        firstPosition.row +
        direction +
        5
      ) % 5;

    const secondRow =
      (
        secondPosition.row +
        direction +
        5
      ) % 5;

    firstOutput =
      matrix[firstRow][firstPosition.column];

    secondOutput =
      matrix[secondRow][secondPosition.column];

    explanation =
      mode === "encrypt"
        ? "Move each letter one position downward."
        : "Move each letter one position upward.";
  } else {
    rule = "rectangle";
    ruleTitle = "Rectangle Rule";

    firstOutput =
      matrix[firstPosition.row][
        secondPosition.column
      ];

    secondOutput =
      matrix[secondPosition.row][
        firstPosition.column
      ];

    explanation =
      "Keep each letter in its row and move it to the other letter's column.";
  }

  return {
    ...pair,
    input: pair.pair,
    output: `${firstOutput}${secondOutput}`,
    outputLetters: {
      first: firstOutput,
      second: secondOutput,
    },
    positions: {
      first: firstPosition,
      second: secondPosition,
    },
    rule,
    ruleTitle,
    explanation,
  };
}

export function removeProbableFillers(value) {
  const characters =
    String(value || "").split("");

  const result = [];

  for (
    let index = 0;
    index < characters.length;
    index += 1
  ) {
    const previous = characters[index - 1];
    const current = characters[index];
    const next = characters[index + 1];

    const probableFiller =
      (
        current === "X" ||
        current === "Q"
      ) &&
      previous &&
      next &&
      previous === next;

    if (!probableFiller) {
      result.push(current);
    }
  }

  const lastCharacter =
    result[result.length - 1];

  if (
    lastCharacter === "X" ||
    lastCharacter === "Q"
  ) {
    result.pop();
  }

  return result.join("");
}