import { describe, expect, test } from "vitest";
import { isAllowed, permissionKey, type PermissionKey } from "./access";

const granted: PermissionKey[] = ["users:read", "branches:read"];

describe("isAllowed", () => {
  test("public y authenticated no piden permisos", () => {
    expect(isAllowed("public", [])).toBe(true);
    expect(isAllowed("authenticated", [])).toBe(true);
  });

  test("permission exige el permiso exacto", () => {
    expect(isAllowed({ permission: ["users", "read"] }, granted)).toBe(true);
    expect(isAllowed({ permission: ["users", "manage"] }, granted)).toBe(false);
    expect(isAllowed({ permission: ["roles", "read"] }, granted)).toBe(false);
  });

  test("sin permisos concedidos todo permiso se deniega", () => {
    expect(isAllowed({ permission: ["users", "read"] }, [])).toBe(false);
  });

  test("anyOf se cumple con uno solo", () => {
    expect(isAllowed({ anyOf: [["roles", "read"], ["branches", "read"]] }, granted)).toBe(true);
    expect(isAllowed({ anyOf: [["roles", "read"], ["roles", "manage"]] }, granted)).toBe(false);
    expect(isAllowed({ anyOf: [] }, granted)).toBe(false);
  });
});

test("permissionKey une módulo y acción", () => {
  expect(permissionKey("users", "manage")).toBe("users:manage");
});
