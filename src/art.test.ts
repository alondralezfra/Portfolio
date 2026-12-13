import { describe, expect, it } from "vitest";
import experiences from "./data/experiences.json";
import projects from "./data/projects.json";
import { art } from "./art";

describe("art", () => {
  it("finds the bread for every project and the drink for every job", () => {
    for (const { id } of projects) expect(art.bread(id), `bread: ${id}`).toEqual(expect.any(String));
    for (const { id } of experiences) expect(art.drink(id), `drink: ${id}`).toEqual(expect.any(String));
  });

  it("has the empty tray", () => {
    expect(art.tray).toEqual(expect.any(String));
  });

  it("has nothing for an item that has not been drawn yet", () => {
    expect(art.bread("not-drawn-yet")).toBeUndefined();
    expect(art.drink("not-drawn-yet")).toBeUndefined();
    expect(art.bread("")).toBeUndefined();
  });

  it("never finds a drawing outside its own folder, whatever the id", () => {
    expect(art.bread("../drinks/somos")).toBeUndefined();
    expect(art.drink("../breads/formism")).toBeUndefined();
  });

  it("keeps breads and drinks apart", () => {
    expect(art.bread("somos")).toBeUndefined(); // a job id, not a project id
    expect(art.drink("formism")).toBeUndefined(); // a project id, not a job id
  });
});
