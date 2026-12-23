declare module "citeproc" {
    export class Engine {
        constructor(
            system: {
                retrieveLocale(): string;
                retrieveItem(id: string): object;
                variableWrapper(
                    params: { itemData: { URL?: unknown; DOI?: unknown }; variableNames: string[] },
                    before: string,
                    html: string,
                    after: string,
                ): string;
            },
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
