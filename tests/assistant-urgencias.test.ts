import assert from 'node:assert/strict';
import { test } from 'node:test';
import { getEmergencyAnswer } from '../src/lib/assistant/guidance';

const urgentes: Array<[string, RegExp]> = [
  ['Mi perro tuvo convulsiones esta mañana', /emergencia vital/],
  ['Mi perra se colapsó en el patio', /emergencia vital/],
  ['Mi perro respira mal desde hace un rato', /emergencia vital/],
  ['Mi perro perdió el conocimiento', /emergencia vital/],
  ['Creo que mi perro tiene golpe de calor, jadea mucho', /enfriarlo/],
  ['A mi perra le dio un golpe de calor en el paseo', /agua fresca/],
  ['Mi perro comió chocolate hace una hora', /tóxico/],
  ['Se comió una pastilla de ibuprofeno', /veterinario/],
];

for (const [pregunta, esperado] of urgentes) {
  test(`activa el aviso de urgencia: «${pregunta}»`, () => {
    assert.match(getEmergencyAnswer(pregunta) ?? '', esperado);
  });
}

const noUrgentes = [
  '¿Cómo prevenir un golpe de calor en mi perro mayor?',
  '¿Puede comer chocolate un perro?',
  'Mi perro no responde a su nombre desde hace meses',
  'Mi perro tiene colapso traqueal, ¿qué collar le pongo?',
  '¿Qué plantas son veneno para perros?',
];

for (const pregunta of noUrgentes) {
  test(`no activa el aviso de urgencia: «${pregunta}»`, () => {
    assert.equal(getEmergencyAnswer(pregunta), null);
  });
}
