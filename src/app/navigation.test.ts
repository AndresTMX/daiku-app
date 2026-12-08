import { describe, expect, test } from "vitest";
import type { PermissionKey } from "../core/auth/access";
import { filterNavigation, isRouteActive, navigation } from "./navigation";

const ids = (granted: PermissionKey[]) =>
  filterNavigation(navigation, granted).map((item) => [item.id, item.children?.map((c) => c.id)]);

describe("filterNavigation", () => {
  test("sin permisos solo queda Inicio", () => {
    expect(ids([])).toEqual([["home", undefined]]);
  });

  test("el grupo aparece solo con los hijos permitidos", () => {
    expect(ids(["users:read"])).toEqual([
      ["home", undefined],
      ["administration", ["users"]],
    ]);
    expect(ids(["branches:read", "roles:read"])).toEqual([
      ["home", undefined],
      ["administration", ["branches", "roles"]],
    ]);
  });

  test("con todos los permisos de lectura se ven los tres hijos", () => {
    expect(ids(["users:read", "branches:read", "roles:read"])).toEqual([
      ["home", undefined],
      ["administration", ["users", "branches", "roles"]],
    ]);
  });

  test("un permiso de escritura no abre el menú de lectura", () => {
    expect(ids(["users:manage"])).toEqual([["home", undefined]]);
  });

  test("clientes:read muestra el grupo Ventas con Clientes", () => {
    expect(ids(["clients:read"])).toEqual([
      ["home", undefined],
      ["sales", ["clients"]],
    ]);
  });

  test("projects:read añade Proyectos al grupo Ventas", () => {
    expect(ids(["clients:read", "projects:read"])).toEqual([
      ["home", undefined],
      ["sales", ["clients", "projects"]],
    ]);
  });

  test("los grupos conservan su orden: Ventas antes que Administración", () => {
    expect(ids(["users:read", "clients:read"]).map(([id]) => id)).toEqual(["home", "sales", "administration"]);
  });

  test("no muta la navegación original", () => {
    filterNavigation(navigation, []);
    expect(navigation.find((item) => item.id === "administration")?.children).toHaveLength(3);
  });
});

describe("isRouteActive", () => {
  test("la raíz solo coincide exacta", () => {
    expect(isRouteActive("/", "/")).toBe(true);
    expect(isRouteActive("/administracion/usuarios", "/")).toBe(false);
  });

  test("una ruta coincide con sus subrutas, no con prefijos parciales", () => {
    expect(isRouteActive("/administracion/usuarios", "/administracion/usuarios")).toBe(true);
    expect(isRouteActive("/administracion/usuarios/42", "/administracion/usuarios")).toBe(true);
    expect(isRouteActive("/administracion/usuariosx", "/administracion/usuarios")).toBe(false);
  });
});
