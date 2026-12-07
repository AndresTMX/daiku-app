import { describe, expect, test } from "vitest";
import { safeNextPath } from "./safeNextPath";

describe("safeNextPath", () => {
  test("acepta rutas internas, con query", () => {
    expect(safeNextPath("/administracion/usuarios")).toBe("/administracion/usuarios");
    expect(safeNextPath("/administracion/usuarios?tab=x")).toBe("/administracion/usuarios?tab=x");
  });

  test("usa el respaldo si falta o está vacío", () => {
    expect(safeNextPath(null)).toBe("/");
    expect(safeNextPath(undefined)).toBe("/");
    expect(safeNextPath("")).toBe("/");
    expect(safeNextPath(null, "/inicio")).toBe("/inicio");
  });

  test.each([
    ["URL absoluta", "https://evil.example"],
    ["protocolo relativo", "//evil.example"],
    ["sin barra inicial", "evil"],
    ["barra invertida", "/\\evil.example"],
    ["carácter de control", "/ok\nSet-Cookie: x"],
    ["pantalla de auth (evita bucles)", "/auth/login"],
    ["raíz de auth", "/auth"],
  ])("rechaza %s", (_caso, raw) => {
    expect(safeNextPath(raw)).toBe("/");
  });
});
