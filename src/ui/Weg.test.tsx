// @vitest-environment jsdom
import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, test } from "vitest";
import { Weg } from "./Weg";

afterEach(cleanup);

function zeige(teil: Partial<Parameters<typeof Weg>[0]> = {}) {
  render(<Weg heute="2027-01-06" sterne={{}} ueberbrueckt={[]} {...teil} />);
  return within(screen.getByRole("list", { name: "Dein Weg zur Prüfung" }));
}

describe("Weg zur Prüfung", () => {
  test("hat 68 Felder und das Ziel", () => {
    const weg = zeige();
    expect(weg.getAllByRole("listitem")).toHaveLength(69);
    expect(weg.getByLabelText("30. Dezember")).toBeTruthy();
    expect(weg.getByLabelText("7. März")).toBeTruthy();
    expect(weg.getByLabelText("8. März: Prüfung")).toBeTruthy();
  });

  test("ein erledigter Tag zeigt seine Sterne", () => {
    const weg = zeige({ sterne: { "2027-01-05": 2 } });
    expect(weg.getByLabelText("5. Januar: 2 Sterne")).toBeTruthy();
  });

  test("ein Tag mit einem Stern steht in der Einzahl", () => {
    const weg = zeige({ sterne: { "2027-01-05": 1 } });
    expect(weg.getByLabelText("5. Januar: 1 Stern")).toBeTruthy();
  });

  test("ein verpasster Tag bleibt leer", () => {
    const weg = zeige();
    expect(weg.getByLabelText("4. Januar").querySelector("svg")).toBeNull();
  });

  test("ein überbrückter Tag ist als Joker gekennzeichnet", () => {
    const weg = zeige({ ueberbrueckt: ["2027-01-05"] });
    expect(weg.getByLabelText("5. Januar: Joker")).toBeTruthy();
  });

  test("heute ist hervorgehoben", () => {
    const weg = zeige();
    expect(weg.getByLabelText("6. Januar, heute").getAttribute("aria-current")).toBe("date");
  });
});
