# Protocolo de verificación — mtps-aguinaldo-2026-08

**Servicio:** https://www.mtps.gob.sv/servicios/calculo-de-indemnizacion-en-linea/
**Observado originalmente:** 20/08/2026
**Respalda:** aguinaldoCycleStart, aguinaldoScaleOnExit

Cada caso se teclea tal cual. Ningún campo se interpreta: si el
formulario ofrece una opción que no está aquí, dejala en su valor por
defecto y anotalo. Guardá la captura con el nombre indicado.

Los DOS RENGLONES del aguinaldo son lo que hay que mirar. El servicio
imprime el período que cubre cada uno: ese período es la evidencia, y el
monto por sí solo cuadraría con más de una lectura.

---

## Caso A

_Separa las cuatro lecturas a la vez: el ciclo (12 de diciembre contra año calendario) y si la fecha de corte topa el devengo. Las cuatro dan cifras distintas._

### Teclear

| Campo | Valor |
|---|---|
| Fecha de ingreso | `20/12/2024` |
| Fecha de salida | `30/11/2025` |
| Salario mensual | `900.00` |
| Sector | comercio |
| Motivo de terminación | despido |
| ¿Aguinaldo del ciclo anterior ya pagado? | NO |
| Días de salario pendiente | 0 |
| Vacaciones completas no gozadas | 0 |

### Debe imprimir

| Renglón | Período | Monto |
|---|---|---|
| AGUINALDO COMPLETO | `12/12/2023 - 11/12/2024` | $0.00 |
| AGUINALDO PROPORCIONAL | `12/12/2024 - 30/11/2025` | $426.58 |

> Los **montos** vienen de la sesión de agosto de 2026. Los **períodos** son la predicción de este proyecto y no evidencia todavía: si el servicio imprime otra cosa, eso es el hallazgo. Anotalo y no ajustes el archivo para que cuadre.

**Captura:** `evidence/mtps-aguinaldo-2026-08/caso-A.png`

---

## Caso B

_La constancia oficial de renuncia. Su línea de aguinaldo sólo cuadra si el ciclo abrió el 12 de diciembre: trece días, no ninguno._

### Teclear

| Campo | Valor |
|---|---|
| Fecha de ingreso | `01/11/2021` |
| Fecha de salida | `24/12/2025` |
| Salario mensual | `937.54` |
| Sector | comercio |
| Motivo de terminación | renuncia |
| ¿Aguinaldo del ciclo anterior ya pagado? | SÍ |
| Días de salario pendiente | 0 |
| Vacaciones completas no gozadas | 0 |

### Debe imprimir

| Renglón | Período | Monto |
|---|---|---|
| AGUINALDO COMPLETO | `12/12/2024 - 11/12/2025` | $0.00 |
| AGUINALDO PROPORCIONAL | `12/12/2025 - 24/12/2025` | $21.15 |

> Los **montos** vienen de la sesión de agosto de 2026. Los **períodos** son la predicción de este proyecto y no evidencia todavía: si el servicio imprime otra cosa, eso es el hallazgo. Anotalo y no ajustes el archivo para que cuadre.

**Captura:** `evidence/mtps-aguinaldo-2026-08/caso-B.png`

---

## Caso C

_Los dos renglones a la vez: un ciclo cerrado sin cobrar más la fracción del que abrió después. Es el caso que una sola cifra no podía expresar._

### Teclear

| Campo | Valor |
|---|---|
| Fecha de ingreso | `01/01/2020` |
| Fecha de salida | `30/06/2026` |
| Salario mensual | `900.00` |
| Sector | comercio |
| Motivo de terminación | despido |
| ¿Aguinaldo del ciclo anterior ya pagado? | NO |
| Días de salario pendiente | 0 |
| Vacaciones completas no gozadas | 0 |

### Debe imprimir

| Renglón | Período | Monto |
|---|---|---|
| AGUINALDO COMPLETO | `12/12/2024 - 11/12/2025` | $570.00 |
| AGUINALDO PROPORCIONAL | `12/12/2025 - 30/06/2026` | $313.89 |

> Los **montos** vienen de la sesión de agosto de 2026. Los **períodos** son la predicción de este proyecto y no evidencia todavía: si el servicio imprime otra cosa, eso es el hallazgo. Anotalo y no ajustes el archivo para que cuadre.

**Captura:** `evidence/mtps-aguinaldo-2026-08/caso-C.png`

---

## Caso D

_A qué día se lee la escala para quien sale antes del corte. Dos años cumplidos el 5 de octubre y tres el 15: el ministerio paga quince días, no diecinueve._

### Teclear

| Campo | Valor |
|---|---|
| Fecha de ingreso | `15/10/2023` |
| Fecha de salida | `05/10/2026` |
| Salario mensual | `900.00` |
| Sector | comercio |
| Motivo de terminación | despido |
| ¿Aguinaldo del ciclo anterior ya pagado? | NO |
| Días de salario pendiente | 0 |
| Vacaciones completas no gozadas | 0 |

### Debe imprimir

| Renglón | Período | Monto |
|---|---|---|
| AGUINALDO COMPLETO | `12/12/2024 - 11/12/2025` | $450.00 |
| AGUINALDO PROPORCIONAL | `12/12/2025 - 05/10/2026` | $367.40 |

> Los **montos** vienen de la sesión de agosto de 2026. Los **períodos** son la predicción de este proyecto y no evidencia todavía: si el servicio imprime otra cosa, eso es el hallazgo. Anotalo y no ajustes el archivo para que cuadre.

**Captura:** `evidence/mtps-aguinaldo-2026-08/caso-D.png`

---

## Caso E

_Una salida entre el cierre del ciclo y fin de año: el ciclo cerrado es el de ESE diciembre y la fracción nueva son cuatro días. Fija el borde del 11 de diciembre._

### Teclear

| Campo | Valor |
|---|---|
| Fecha de ingreso | `01/11/2023` |
| Fecha de salida | `15/12/2026` |
| Salario mensual | `900.00` |
| Sector | comercio |
| Motivo de terminación | despido |
| ¿Aguinaldo del ciclo anterior ya pagado? | NO |
| Días de salario pendiente | 0 |
| Vacaciones completas no gozadas | 0 |

### Debe imprimir

| Renglón | Período | Monto |
|---|---|---|
| AGUINALDO COMPLETO | `12/12/2025 - 11/12/2026` | $570.00 |
| AGUINALDO PROPORCIONAL | `12/12/2026 - 15/12/2026` | $6.25 |

> Los **montos** vienen de la sesión de agosto de 2026. Los **períodos** son la predicción de este proyecto y no evidencia todavía: si el servicio imprime otra cosa, eso es el hallazgo. Anotalo y no ajustes el archivo para que cuadre.

**Captura:** `evidence/mtps-aguinaldo-2026-08/caso-E.png`

---

## Caso F

_El mismo caso C con el bono anterior cobrado. Confirma que la bandera descarga el ciclo cerrado y deja intacto el que corre, en vez de apagar los dos._

### Teclear

| Campo | Valor |
|---|---|
| Fecha de ingreso | `01/01/2020` |
| Fecha de salida | `30/06/2026` |
| Salario mensual | `900.00` |
| Sector | comercio |
| Motivo de terminación | despido |
| ¿Aguinaldo del ciclo anterior ya pagado? | SÍ |
| Días de salario pendiente | 0 |
| Vacaciones completas no gozadas | 0 |

### Debe imprimir

| Renglón | Período | Monto |
|---|---|---|
| AGUINALDO COMPLETO | `12/12/2024 - 11/12/2025` | $0.00 |
| AGUINALDO PROPORCIONAL | `12/12/2025 - 30/06/2026` | $313.89 |

> Los **montos** vienen de la sesión de agosto de 2026. Los **períodos** son la predicción de este proyecto y no evidencia todavía: si el servicio imprime otra cosa, eso es el hallazgo. Anotalo y no ajustes el archivo para que cuadre.

**Captura:** `evidence/mtps-aguinaldo-2026-08/caso-F.png`

---

## Al terminar

Para cada caso corrido, en `app/evidence.ts`:

1. Poné el nombre del archivo en `capture`.
2. Corregí `printed` con lo que el servicio imprimió DE VERDAD.
3. Poné `verified: true`.

`npm test` compara entonces cada caso contra el motor. Si algo falla, el
modelo y el ministerio se separaron: no edites la transcripción para que
cuadre — es lo único que volvería inútil este archivo.

