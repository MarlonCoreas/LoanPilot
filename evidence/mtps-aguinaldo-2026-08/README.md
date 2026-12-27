# Evidencia observada — ciclo del aguinaldo

Capturas del servicio de cálculo en línea del MTPS, corridas para fijar el
período de devengo del aguinaldo.

**No es una fuente.** `aguinaldoCycleStart` sigue marcada SIN FUENTE: ningún
artículo del capítulo VII fija el período, y esto registra lo que hace una
institución, no lo que dice un texto. Si un decreto llega a fijarlo, manda el
documento y esta carpeta pasa a ser historia.

## Qué hay aquí

| Archivo | Qué es |
|---|---|
| `PROTOCOLO.md` | Lo que hay que teclear y lo que debe salir. **Generado** desde `app/evidence.ts` con `npm run evidence:protocol`; no editar a mano. |
| `caso-*.png` | Una captura por caso, con la pantalla de resultados completa. |

## Cómo se usa

Los seis casos viven en `app/evidence.ts` con sus entradas exactas y lo que el
servicio imprimió. `tests/evidence.test.mjs` corre cada entrada por el motor y
falla si se separan.

Al correr un caso: poné el nombre del archivo en `capture`, corregí `printed`
con lo que el servicio imprimió **de verdad**, y poné `verified: true`.

Si una comparación falla, el modelo y el ministerio se separaron. **No edites la
transcripción para que cuadre**: es lo único que volvería inútil este archivo.

## Qué debe mostrar la captura

- Los campos de entrada, legibles, para poder confirmar qué se tecleó.
- Los dos renglones del aguinaldo **con su período impreso**. El período es la
  evidencia; el monto solo cuadraría con más de una lectura.
- La fecha de la sesión, si el servicio la imprime.

Sin recortar a un solo renglón: una captura que muestra la cifra y no las
entradas no prueba de qué caso salió.
