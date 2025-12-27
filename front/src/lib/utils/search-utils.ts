export function removeAccents(str: string) {
  return str
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();
}

const ORDINALS: Record<string, number> = {
  primero: 1, primera: 1,
  segundo: 2, segunda: 2,
  tercero: 3, tercera: 3,
  cuarto: 4, cuarta: 4,
  quinto: 5, quinta: 5,
  sexto: 6, sexta: 6,
  septimo: 7, septima: 7,
  octavo: 8, octava: 8,
  noveno: 9, novena: 9,
  decimo: 10, decima: 10,
};

export function matchesPositionQuery(position: number | null | undefined, rawQuery: string) {
  if (!rawQuery || position == null) return false;
  const q = removeAccents(rawQuery).trim().toLowerCase();

  // Check numeric forms (e.g. "1", "#1", "pos 1", "1°")
  const num = q.match(/\d+/);
  if (num) {
    const n = Number(num[0]);
    if (!Number.isNaN(n) && n === position) return true;
  }

  // Clean non-alphanumeric and check ordinal words (primero, segundo...)
  const cleaned = q.replace(/[^a-z0-9]/g, "");
  if (ORDINALS[cleaned] && ORDINALS[cleaned] === position) return true;

  return false;
}
