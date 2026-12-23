import data from "../../content/blogs/piano/repertoire.json";
import { readRepertoire } from "./repertoire.ts";

export const repertoire = readRepertoire(data);
