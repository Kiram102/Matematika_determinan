/* ============================================================
   determinan.js
   - Auto-generate input 2x2 / 3x3
   - Hitung determinan + tampilkan langkah
   ============================================================ */

/* ------------------------------------------------------------
   1) Helper: format angka (kalau kamu mau desimal)
   ------------------------------------------------------------ */
function formatNumber(value, decimals = 2) {
  const n = Number(value);
  if (!Number.isFinite(n)) return "0";

  // Bulatkan sesuai decimals, lalu buang trailing zero
  const s = n.toFixed(decimals);

  // hapus nol di belakang, lalu hapus titik kalau jadi integer
  return s.replace(/\.?0+$/, "");
}

/* ------------------------------------------------------------
   2) Generate input matrix sesuai ukuran (2 atau 3)
   ------------------------------------------------------------ */
function renderMatrixInputs(size) {
  // ambil container input
  const box = document.getElementById("matrixInputs");
  if (!box) return;

  // kosongkan isi lama
  box.innerHTML = "";

  // ubah jumlah kolom grid sesuai size (Tailwind grid-cols-2 / grid-cols-3)
  // NOTE: karena class tailwind kamu awalnya grid-cols-4, kita ganti dinamis
  box.classList.remove("grid-cols-4", "grid-cols-3", "grid-cols-2");
  box.classList.add(size === 2 ? "grid-cols-2" : "grid-cols-3");

  // bikin input sebanyak size*size
  for (let i = 0; i < size * size; i++) {
    const input = document.createElement("input");
    input.type = "number";
    input.value = "0";

    // pakai class yang sama seperti input kamu
    input.className =
      "w-full h-12 md:h-16 border border-gray-300 rounded text-center text-base md:text-lg focus:outline-none focus:ring-2 focus:ring-blue-500";

    box.appendChild(input);
  }
}

/* ------------------------------------------------------------
   3) Ambil matriks dari input (hasil array 2D)
   ------------------------------------------------------------ */
function readMatrixFromInputs(size) {
  const box = document.getElementById("matrixInputs");
  if (!box) throw new Error("Container input matrix tidak ditemukan.");

  const inputs = box.querySelectorAll('input[type="number"]');
  if (inputs.length !== size * size) {
    throw new Error(`Jumlah input tidak sesuai untuk matriks ${size}x${size}.`);
  }

  const matrix = [];
  let idx = 0;

  for (let r = 0; r < size; r++) {
    const row = [];
    for (let c = 0; c < size; c++) {
      const raw = inputs[idx].value;
      const num = raw === "" ? 0 : Number(raw);

      if (Number.isNaN(num)) {
        throw new Error("Ada input yang bukan angka valid.");
      }

      row.push(num);
      idx++;
    }
    matrix.push(row);
  }

  return matrix;
}

/* ------------------------------------------------------------
   4) Determinan 2x2 + langkah
   det = (a*d) - (b*c)
   ------------------------------------------------------------ */
function determinant2x2WithSteps(m, decimals) {
  const a = m[0][0],
    b = m[0][1];
  const c = m[1][0],
    d = m[1][1];

  const ad = a * d;
  const bc = b * c;
  const det = ad - bc;

  const steps = `
    <h4 class="text-base md:text-lg text-blue-600 font-semibold mb-3">Langkah Perhitungan (2×2)</h4>

    <p class="text-gray-700 mb-2"><b>Matriks:</b></p>
    <pre class="bg-white p-3 rounded border overflow-auto mb-3">
| ${a}  ${b} |
| ${c}  ${d} |
    </pre>

    <p class="text-gray-700 mb-2"><b>Rumus:</b></p>
    <p class="font-mono mb-3">det(A) = (a·d) − (b·c)</p>

    <p class="text-gray-700 mb-2"><b>Substitusi:</b></p>
    <p class="font-mono mb-3">det(A) = (${a}·${d}) − (${b}·${c})</p>

    <p class="text-gray-700 mb-2"><b>Hitung:</b></p>
    <p class="font-mono mb-3">= ${ad} − ${bc}</p>

    <p class="text-gray-700 mb-2"><b>Hasil:</b></p>
    <p class="font-mono">det(A) = ${formatNumber(det, decimals)}</p>
  `;

  return { det, steps };
}

/* ------------------------------------------------------------
   5) Determinan 3x3 + langkah (ekspansi baris pertama)
   det = a(ei−fh) − b(di−fg) + c(dh−eg)
   ------------------------------------------------------------ */
function determinant3x3WithSteps(m, decimals) {
  const a = m[0][0],
    b = m[0][1],
    c = m[0][2];
  const d = m[1][0],
    e = m[1][1],
    f = m[1][2];
  const g = m[2][0],
    h = m[2][1],
    i = m[2][2];

  const ei = e * i;
  const fh = f * h;
  const part1 = ei - fh;
  const term1 = a * part1;

  const di = d * i;
  const fg = f * g;
  const part2 = di - fg;
  const term2 = b * part2; // nanti DIKURANG

  const dh = d * h;
  const eg = e * g;
  const part3 = dh - eg;
  const term3 = c * part3;

  const det = term1 - term2 + term3;

  const steps = `
    <h4 class="text-base md:text-lg text-blue-600 font-semibold mb-3">Langkah Perhitungan (3×3)</h4>

    <p class="text-gray-700 mb-2"><b>Matriks:</b></p>
    <pre class="bg-white p-3 rounded border overflow-auto mb-3">
| ${a}  ${b}  ${c} |
| ${d}  ${e}  ${f} |
| ${g}  ${h}  ${i} |
    </pre>

    <p class="text-gray-700 mb-2"><b>Rumus (ekspansi baris pertama):</b></p>
    <p class="font-mono mb-3">det(A) = a(ei − fh) − b(di − fg) + c(dh − eg)</p>

    <p class="text-gray-700 mb-2"><b>Substitusi:</b></p>
    <p class="font-mono mb-3">
      det(A) = ${a}(${e}·${i} − ${f}·${h}) − ${b}(${d}·${i} − ${f}·${g}) + ${c}(${d}·${h} − ${e}·${g})
    </p>

    <p class="text-gray-700 mb-2"><b>Hitung bagian dalam kurung:</b></p>
    <p class="font-mono mb-3">
      (ei − fh) = (${e}·${i} − ${f}·${h}) = (${ei} − ${fh}) = ${part1}<br/>
      (di − fg) = (${d}·${i} − ${f}·${g}) = (${di} − ${fg}) = ${part2}<br/>
      (dh − eg) = (${d}·${h} − ${e}·${g}) = (${dh} − ${eg}) = ${part3}
    </p>

    <p class="text-gray-700 mb-2"><b>Kalikan koefisien:</b></p>
    <p class="font-mono mb-3">
      a(ei − fh) = ${a}·${part1} = ${term1}<br/>
      b(di − fg) = ${b}·${part2} = ${term2} (ini akan dikurang)<br/>
      c(dh − eg) = ${c}·${part3} = ${term3}
    </p>

    <p class="text-gray-700 mb-2"><b>Gabungkan sesuai tanda:</b></p>
    <p class="font-mono mb-3">det(A) = ${term1} − ${term2} + ${term3} = ${det}</p>

    <p class="text-gray-700 mb-2"><b>Hasil:</b></p>
    <p class="font-mono">det(A) = ${formatNumber(det, decimals)}</p>
  `;

  return { det, steps };
}

/* ------------------------------------------------------------
   6) Pilih perhitungan sesuai size
   ------------------------------------------------------------ */
function determinantWithSteps(matrix, decimals) {
  const n = matrix.length;

  if (n === 2) return determinant2x2WithSteps(matrix, decimals);
  if (n === 3) return determinant3x3WithSteps(matrix, decimals);

  throw new Error("Saat ini hanya mendukung 2x2 dan 3x3.");
}

/* ------------------------------------------------------------
   7) Setup: event select size + tombol hitung
   ------------------------------------------------------------ */
function setupDeterminantCalculator() {
  const sizeSelect = document.getElementById("matrixSize");
  const btnHitung = document.getElementById("btnHitung");
  const resultEl = document.getElementById("detResult");
  const stepsBox = document.getElementById("stepsBox");

  // kalau elemen penting tidak ada, stop
  if (!sizeSelect || !btnHitung || !resultEl || !stepsBox) return;

  // render awal sesuai pilihan default (2 atau 3)
  renderMatrixInputs(Number(sizeSelect.value));

  // kalau ukuran berubah, regenerate input
  sizeSelect.addEventListener("change", function () {
    const size = Number(sizeSelect.value);

    // regenerate input sesuai size
    renderMatrixInputs(size);

    // reset hasil & langkah biar bersih
    resultEl.textContent = "0";
    stepsBox.innerHTML = "";
  });

  // klik tombol hitung
  btnHitung.addEventListener("click", function () {
    const size = Number(sizeSelect.value);

    // decimals default 4 (kalau kamu belum bikin select desimal)
    const decimals = 4;

    try {
      // baca matriks dari input
      const matrix = readMatrixFromInputs(size);

      // hitung + steps
      const { det, steps } = determinantWithSteps(matrix, decimals);

      // tampilkan hasil
      resultEl.textContent = formatNumber(det, decimals);

      // tampilkan langkah
      stepsBox.innerHTML = steps;

      // add invers
      const invResultEl = document.getElementById("invResult");
      const invStepsBox = document.getElementById("invStepsBox");

      // hitung invers + steps (dari invers.js)
      if (invResultEl && invStepsBox) {
        const invDecimals = decimals; // samain aja
        const { inv, steps: invSteps } = inverseWithSteps(matrix, invDecimals);

        invStepsBox.innerHTML = invSteps;

        if (inv === null) {
          invResultEl.textContent = "Tidak ada (det = 0)";
        } else {
          // tampilkan matrix invers sebagai teks sederhana
          invResultEl.textContent = inv
            .map((row) =>
              row.map((v) => formatNumber(v, invDecimals)).join("\t"),
            )
            .join("\n");
        }
      }
    } catch (err) {
      alert(err.message);
    }
  });
}

/* ------------------------------------------------------------
   8) Jalankan saat DOM siap
   ------------------------------------------------------------ */
document.addEventListener("DOMContentLoaded", function () {
  setupDeterminantCalculator();
});
