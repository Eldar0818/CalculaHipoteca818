// --- Cálculo principal de pago mensual (Capital e Interés) ---
function calcularPagoMensual(principal, tasaAnual, años) {
  const tasaMensual = tasaAnual / 12;
  const numeroPagos = años * 12;

  if (tasaMensual === 0) return principal / numeroPagos;

  const numerador = tasaMensual * Math.pow(1 + tasaMensual, numeroPagos);
  const denominador = Math.pow(1 + tasaMensual, numeroPagos) - 1;

  return principal * (numerador / denominador);
}

// --- Cálculo del ahorro de interés con pagos extra ---
function calcularAhorroInteres(principal, tasaAnual, años, pagoExtra) {
  const tasaMensual = tasaAnual / 12;
  const pagoOriginal = calcularPagoMensual(principal, tasaAnual, años);
  const pagosTotales = años * 12;
  const interesTotalOriginal = pagoOriginal * pagosTotales - principal;

  if (pagoExtra <= 0) {
    return { interesAhorrado: 0, tiempoAhorrado: '0 años, 0 meses', interesTotalOriginal };
  }

  let saldo = principal;
  let contadorPagos = 0;
  let nuevoInteresTotal = 0;
  const pagoAcelerado = pagoOriginal + pagoExtra;

  while (saldo > 0) {
    const interesMensual = saldo * tasaMensual;
    nuevoInteresTotal += interesMensual;
    saldo += interesMensual;

    let pago = Math.min(saldo, pagoAcelerado);
    saldo -= pago;
    contadorPagos++;

    if (contadorPagos > 600) break;
  }

  const interesAhorrado = interesTotalOriginal - nuevoInteresTotal;
  const mesesAhorrados = pagosTotales - contadorPagos;
  const añosAhorrados = Math.floor(mesesAhorrados / 12);
  const mesesRestantes = Math.max(0, mesesAhorrados % 12);

  return {
    interesAhorrado,
    tiempoAhorrado: `${añosAhorrados} años, ${mesesRestantes} meses`,
    interesTotalOriginal,
  };
}

// --- Restablecer resultados ---
function resetearResultados() {
  const cero = '$0.00';
  document.getElementById('loanPrincipal').textContent = cero;
  document.getElementById('monthlyPayment').textContent = cero;
  document.getElementById('pitiPayment').textContent = '---';
  document.getElementById('originalInterest').textContent = cero;
  document.getElementById('interestSaved').textContent = cero;
  document.getElementById('timeSaved').textContent = '0 años, 0 meses';
}

// --- Evento principal del formulario ---
document.getElementById('mortgageForm').addEventListener('submit', (e) => {
  e.preventDefault();

  const precio = parseFloat(document.getElementById('price').value);
  const pagoInicial = parseFloat(document.getElementById('downPayment').value);
  const tasa = parseFloat(document.getElementById('annualRate').value);
  const años = parseInt(document.getElementById('years').value);
  const pagoExtra = parseFloat(document.getElementById('extraPayment').value || 0);
  const impuestoAnual = parseFloat(document.getElementById('annualTax').value || 0);
  const seguroAnual = parseFloat(document.getElementById('annualInsurance').value || 0);

  const principal = precio - pagoInicial;
  const tasaDecimal = tasa / 100;

  if (isNaN(principal) || isNaN(tasaDecimal) || isNaN(años) || principal <= 0 || años <= 0 || tasaDecimal < 0) {
    alert('Por favor, verifica que todos los campos tengan valores válidos.');
    return;
  }

  const pagoMensual = calcularPagoMensual(principal, tasaDecimal, años);
  const ahorro = calcularAhorroInteres(principal, tasaDecimal, años, pagoExtra);

  const pagoMensualTI = (impuestoAnual + seguroAnual) / 12;
  const pagoPITI = pagoMensual + pagoMensualTI;

  document.getElementById('loanPrincipal').textContent = `$${principal.toFixed(2)}`;
  document.getElementById('monthlyPayment').textContent = `$${pagoMensual.toFixed(2)}`;
  document.getElementById('pitiPayment').textContent = `$${pagoPITI.toFixed(2)}`;
  document.getElementById('originalInterest').textContent = `$${ahorro.interesTotalOriginal.toFixed(2)}`;
  document.getElementById('interestSaved').textContent = `$${ahorro.interesAhorrado.toFixed(2)}`;
  document.getElementById('timeSaved').textContent = ahorro.tiempoAhorrado;
});

// --- Botón de reinicio ---
document.getElementById('resetBtn').addEventListener('click', () => {
  document.getElementById('mortgageForm').reset();
  resetearResultados();
});
