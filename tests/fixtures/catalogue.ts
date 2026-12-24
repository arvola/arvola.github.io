import { readRepertoire } from "../../src/lib/piano/repertoire.ts";

export const prelude = { id: "chopin-op28-4", title: "Prelude in E minor", catalogue: "op. 28, no. 4" };
export const repertoire = readRepertoire({
    works: [prelude, { id: "waltz", title: "Waltz" }, { id: "etude", title: "Étude" }],
});
