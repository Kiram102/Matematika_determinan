/* ============================================================
   invers.js
   - Hitung invers 2x2 / 3x3
   - Tampilkan langkah (hijau)
   - Mengandalkan formatNumber() dari determinan.js
   ============================================================ */

/* ------------------------------------------------------------
   1) Render matrix rapi: kolom rata (monospace)
   ------------------------------------------------------------ */
function formatMatrixMonospaceLines(matrix, decimals) {
  const formatted = matrix.map((row) =>
    row.map((v) => formatNumber(v, decimals)),
  );

  const cols = formatted[0].length;
  const colWidths = Array.from({ length: cols }, (_, c) =>
    Math.max(...formatted.map((row) => row[c].length)),
  );

  return formatted
    .map(
      (row) =>
        `| ${row.map((s, c) => s.padStart(colWidths[c], " ")).join("  ")} |`,
    )
    .join("\n");
}

function formatMatrixHTML(matrix, decimals) {
  const rows = formatMatrixMonospaceLines(matrix, decimals);
  return `<pre class="bg-white p-3 rounded border overflow-auto mb-3 font-mono whitespace-pre">${rows}</pre>`;
}

/* ------------------------------------------------------------
   2) Invers 2x2 + langkah
   A^-1 = (1/det) * [[d, -b], [-c, a]]
   ------------------------------------------------------------ */
function inverse2x2WithSteps(m, decimals) {
  const a = m[0][0],
    b = m[0][1];
  const c = m[1][0],
    d = m[1][1];

  const det = a * d - b * c;

  if (det === 0) {
    return {
      inv: null,
      steps: `<p class="text-red-600 font-semibold">Matriks tidak punya invers karena determinan = 0.</p>`,
    };
  }

  const adj = [
    [d, -b],
    [-c, a],
  ];

  const inv = [
    [adj[0][0] / det, adj[0][1] / det],
    [adj[1][0] / det, adj[1][1] / det],
  ];

  const steps = `
    <h4 class="text-base md:text-lg text-green-600 font-semibold mb-3">Langkah Invers (2×2)</h4>

    <p class="text-gray-700 mb-2"><b>Matriks:</b></p>
    ${formatMatrixHTML(m, decimals)}

    <p class="text-gray-700 mb-2"><b>Determinan:</b></p>
    <p class="font-mono mb-3">det(A) = (${formatNumber(a, decimals)}·${formatNumber(d, decimals)}) − (${formatNumber(b, decimals)}·${formatNumber(c, decimals)}) = ${formatNumber(det, decimals)}</p>

    <p class="text-gray-700 mb-2"><b>Rumus invers 2×2:</b></p>
    <p class="font-mono mb-3">A⁻¹ = (1/det(A)) · [[d, −b], [−c, a]]</p>

    <p class="text-gray-700 mb-2"><b>Adjugate (khusus 2×2):</b></p>
    ${formatMatrixHTML(adj, decimals)}

    <p class="text-gray-700 mb-2"><b>Kalikan 1/det(A):</b></p>
    <p class="font-mono mb-3">1/det(A) = 1/${formatNumber(det, decimals)}</p>

    <p class="text-gray-700 mb-2"><b>Hasil invers:</b></p>
    ${formatMatrixHTML(inv, decimals)}
  `;

  return { inv, steps };
}

/* ------------------------------------------------------------
   3) Helper untuk invers 3x3 (minor, det2x2, transpose)
   ------------------------------------------------------------ */
function minor2x2(m, r0, r1, c0, c1) {
  return [
    [m[r0][c0], m[r0][c1]],
    [m[r1][c0], m[r1][c1]],
  ];
}

function det2x2(m) {
  return m[0][0] * m[1][1] - m[0][1] * m[1][0];
}

function transpose3x3(m) {
  return [
    [m[0][0], m[1][0], m[2][0]],
    [m[0][1], m[1][1], m[2][1]],
    [m[0][2], m[1][2], m[2][2]],
  ];
}

/* ------------------------------------------------------------
   4) Invers 3x3 + langkah (adjugate/cofactor)
   A^-1 = (1/det(A)) * adj(A)
   ------------------------------------------------------------ */
function inverse3x3WithSteps(m, decimals) {
  // ambil determinan (pakai fungsi dari determinan.js kalau ada)
  let det;
  if (typeof determinant3x3WithSteps === "function") {
    det = determinant3x3WithSteps(m, decimals).det;
  } else {
    const a = m[0][0],
      b = m[0][1],
      c = m[0][2];
    const d = m[1][0],
      e = m[1][1],
      f = m[1][2];
    const g = m[2][0],
      h = m[2][1],
      i = m[2][2];
    det = a * (e * i - f * h) - b * (d * i - f * g) + c * (d * h - e * g);
  }

  if (det === 0) {
    return {
      inv: null,
      steps: `<p class="text-red-600 font-semibold">Matriks tidak punya invers karena determinan = 0.</p>`,
    };
  }

  // minors matrix
  const minors = [
    [
      det2x2(minor2x2(m, 1, 2, 1, 2)), // M11
      det2x2(minor2x2(m, 1, 2, 0, 2)), // M12
      det2x2(minor2x2(m, 1, 2, 0, 1)), // M13
    ],
    [
      det2x2(minor2x2(m, 0, 2, 1, 2)), // M21
      det2x2(minor2x2(m, 0, 2, 0, 2)), // M22
      det2x2(minor2x2(m, 0, 2, 0, 1)), // M23
    ],
    [
      det2x2(minor2x2(m, 0, 1, 1, 2)), // M31
      det2x2(minor2x2(m, 0, 1, 0, 2)), // M32
      det2x2(minor2x2(m, 0, 1, 0, 1)), // M33
    ],
  ];

  // cofactor matrix (tanda + - + / - + - / + - +)
  const cof = [
    [minors[0][0], -minors[0][1], minors[0][2]],
    [-minors[1][0], minors[1][1], -minors[1][2]],
    [minors[2][0], -minors[2][1], minors[2][2]],
  ];

  const adj = transpose3x3(cof);
  const inv = adj.map((row) => row.map((v) => v / det));

  const steps = `
    <h4 class="text-base md:text-lg text-green-600 font-semibold mb-3">Langkah Invers (3×3)</h4>

    <p class="text-gray-700 mb-2"><b>Matriks:</b></p>
    ${formatMatrixHTML(m, decimals)}

    <p class="text-gray-700 mb-2"><b>Determinan:</b></p>
    <p class="font-mono mb-3">det(A) = ${formatNumber(det, decimals)}</p>

    <p class="text-gray-700 mb-2"><b>Rumus:</b></p>
    <p class="font-mono mb-3">A⁻¹ = (1/det(A)) · adj(A)</p>

    <p class="text-gray-700 mb-2"><b>Minor (det submatriks 2×2):</b></p>
    ${formatMatrixHTML(minors, decimals)}

    <p class="text-gray-700 mb-2"><b>Cofactor (pola tanda + − + / − + − / + − +):</b></p>
    ${formatMatrixHTML(cof, decimals)}

    <p class="text-gray-700 mb-2"><b>Adjugate = transpose(cofactor):</b></p>
    ${formatMatrixHTML(adj, decimals)}

    <p class="text-gray-700 mb-2"><b>Kalikan 1/det(A):</b></p>
    <p class="font-mono mb-3">1/det(A) = 1/${formatNumber(det, decimals)}</p>

    <p class="text-gray-700 mb-2"><b>Hasil invers:</b></p>
    ${formatMatrixHTML(inv, decimals)}
  `;

  return { inv, steps };
}

/* ------------------------------------------------------------
   5) Dispatcher
   ------------------------------------------------------------ */
function inverseWithSteps(matrix, decimals) {
  const n = matrix.length;
  if (n === 2) return inverse2x2WithSteps(matrix, decimals);
  if (n === 3) return inverse3x3WithSteps(matrix, decimals);
  throw new Error("Saat ini hanya mendukung invers 2x2 dan 3x3.");
}
