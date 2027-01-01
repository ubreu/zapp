import type { Vorlage } from "./vorlage";
import { VORLAGEN_2011 } from "./vorlagen/mathe-2011";
import { VORLAGEN_2012 } from "./vorlagen/mathe-2012";
import { VORLAGEN_2013 } from "./vorlagen/mathe-2013";
import { VORLAGEN_2014 } from "./vorlagen/mathe-2014";
import { VORLAGEN_2021 } from "./vorlagen/mathe-2021";
import { VORLAGEN_2022 } from "./vorlagen/mathe-2022";
import { VORLAGEN_2023 } from "./vorlagen/mathe-2023";
import { VORLAGEN_2024 } from "./vorlagen/mathe-2024";

/** Alle parametrisierten Mathematikaufgaben. Was hier fehlt, bleibt ein Einzelstück. */
export const VORLAGEN: Vorlage[] = [
  ...VORLAGEN_2011,
  ...VORLAGEN_2012,
  ...VORLAGEN_2013,
  ...VORLAGEN_2014,
  ...VORLAGEN_2021,
  ...VORLAGEN_2022,
  ...VORLAGEN_2023,
  ...VORLAGEN_2024,
];
