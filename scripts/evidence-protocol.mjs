/**
 * Imprime el protocolo de verificación de un paquete de evidencia: lo que hay
 * que teclear en el servicio y lo que debe salir.
 *
 * Se genera desde `app/evidence.ts` en vez de escribirse a mano por la misma
 * razón que las cifras de las fichas salen del motor: una hoja de instrucciones
 * que se copia se desincroniza del caso que describe, y aquí eso significaría
 * que alguien teclea entradas viejas y concluye que el ministerio cambió.
 *
 *   node scripts/evidence-protocol.mjs [> evidence/<bundle>/PROTOCOLO.md]
 */
import { EVIDENCE } from "../app/evidence.ts";

const dmy = (iso) => iso.split("-").reverse().join("/");
const usd = (n) => "$" + n.toFixed(2);
const out = [];

for (const bundle of EVIDENCE) {
  out.push(`# Protocolo de verificación — ${bundle.key}`, "");
  out.push(`**Servicio:** ${bundle.service}`);
  out.push(`**Observado originalmente:** ${dmy(bundle.observedOn)}`);
  out.push(`**Respalda:** ${bundle.rules.join(", ")}`, "");
  out.push("Cada caso se teclea tal cual. Ningún campo se interpreta: si el");
  out.push("formulario ofrece una opción que no está aquí, dejala en su valor por");
  out.push("defecto y anotalo. Guardá la captura con el nombre indicado.", "");
  out.push("Los DOS RENGLONES del aguinaldo son lo que hay que mirar. El servicio");
  out.push("imprime el período que cubre cada uno: ese período es la evidencia, y el");
  out.push("monto por sí solo cuadraría con más de una lectura.", "");

  for (const item of bundle.cases) {
    out.push(`---`, "", `## Caso ${item.id}`, "", `_${item.discriminates}_`, "");
    out.push("### Teclear", "");
    out.push("| Campo | Valor |", "|---|---|");
    out.push(`| Fecha de ingreso | \`${dmy(item.input.startDate)}\` |`);
    out.push(`| Fecha de salida | \`${dmy(item.input.endDate)}\` |`);
    out.push(`| Salario mensual | \`${item.input.monthlySalary.toFixed(2)}\` |`);
    out.push(`| Sector | ${item.input.sector} |`);
    out.push(`| Motivo de terminación | ${item.input.termination} |`);
    out.push(`| ¿Aguinaldo del ciclo anterior ya pagado? | ${item.input.previousBonusCollected ? "SÍ" : "NO"} |`);
    out.push(`| Días de salario pendiente | 0 |`);
    out.push(`| Vacaciones completas no gozadas | 0 |`, "");
    out.push("### Debe imprimir", "");
    out.push("| Renglón | Período | Monto |", "|---|---|---|");
    out.push(`| AGUINALDO COMPLETO | \`${item.printed.cycleClosed}\` | ${usd(item.printed.complete)} |`);
    out.push(`| AGUINALDO PROPORCIONAL | \`${item.printed.cycleRunning}\` | ${usd(item.printed.proportional)} |`);
    out.push("");
    out.push(item.verified
      ? "Confirmado contra captura."
      : "> Los **montos** vienen de la sesión de agosto de 2026. Los **períodos** son"
        + " la predicción de este proyecto y no evidencia todavía: si el servicio"
        + " imprime otra cosa, eso es el hallazgo. Anotalo y no ajustes el archivo"
        + " para que cuadre.");
    out.push("");
    out.push(`**Captura:** \`${bundle.directory}/${item.capture ?? `caso-${item.id}.png`}\``, "");
  }

  out.push("---", "", "## Al terminar", "");
  out.push("Para cada caso corrido, en `app/evidence.ts`:", "");
  out.push("1. Poné el nombre del archivo en `capture`.");
  out.push("2. Corregí `printed` con lo que el servicio imprimió DE VERDAD.");
  out.push("3. Poné `verified: true`.", "");
  out.push("`npm test` compara entonces cada caso contra el motor. Si algo falla, el");
  out.push("modelo y el ministerio se separaron: no edites la transcripción para que");
  out.push("cuadre — es lo único que volvería inútil este archivo.", "");
}

console.log(out.join("\n"));
