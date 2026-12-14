declare module "citeproc" {
    export class Engine {
        constructor(
            system: { retrieveLocale(): string; retrieveItem(id: string): object },
            style: string,
            lang: string,
        );
        appendCitationCluster(cluster: {
            citationItems: { id: string }[];
            properties: { noteIndex: number };
        }): [number, string, string][];
        makeBibliography(): [object, string[]] | false;
    }
}
