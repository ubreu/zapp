// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, test } from "vitest";
import { BEISPIELE, ORIGINALE } from "../daten";
import { Galerie } from "./Galerie";

afterEach(cleanup);

test("die Galerie bietet jedes Beispiel zur Auswahl an und zeigt das erste", () => {
  render(<Galerie />);
  const auswahl = screen.getByRole("navigation", { name: "Beispiele" });
  expect(auswahl.querySelectorAll("button")).toHaveLength(BEISPIELE.length);
  expect(screen.getByText("25 · 37 · 4")).toBeTruthy();
});

test("ein anderes Beispiel lässt sich auswählen", async () => {
  const nutzer = userEvent.setup();
  render(<Galerie />);
  await nutzer.click(screen.getByRole("button", { name: /Zahlenliste/ }));
  expect(screen.getByText("Finde alle zweistelligen Zahlen mit der Quersumme 5.")).toBeTruthy();
});

test("«Nochmals» setzt das Beispiel zurück", async () => {
  const nutzer = userEvent.setup();
  render(<Galerie />);
  await nutzer.click(screen.getByRole("button", { name: "3" }));
  await nutzer.click(screen.getByRole("button", { name: "Prüfen" }));
  expect(screen.getByRole("status")).toBeTruthy();

  await nutzer.click(screen.getByRole("button", { name: "Nochmals" }));
  expect(screen.queryByRole("status")).toBeNull();
  expect(screen.getByRole("button", { name: "Prüfen" })).toBeTruthy();
});

test("die Originalaufgaben lassen sich statt der Beispiele durchsehen", async () => {
  const nutzer = userEvent.setup();
  render(<Galerie />);
  await nutzer.click(screen.getByRole("button", { name: "Originalaufgaben" }));
  const auswahl = screen.getByRole("navigation", { name: "Originalaufgaben" });
  expect(auswahl.querySelectorAll("button")).toHaveLength(ORIGINALE.length);
  expect(screen.getByText("Gestern wurde das Velo von Ali gestohlen.")).toBeTruthy();

  await nutzer.click(screen.getByRole("button", { name: "Beispiele" }));
  expect(screen.getByText("25 · 37 · 4")).toBeTruthy();
});
