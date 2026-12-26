type Point = [number, number];
export declare function inspect(input: unknown): {
    points: Point[];
    area: number;
    warnings: string[];
};
export declare function evidence(p: any): string[];
type Stage = 'draft' | 'approved' | 'dated' | 'notified';
type Entry = {
    stage: Stage;
    date: string;
    ref: string;
    source: string;
};
export type Dossier = {
    caseId: string;
    authority: string;
    scope: string;
    events: Entry[];
};
export declare function review(records: Dossier[]): {
    events: Entry[];
    issues: string[];
    verified: boolean;
};
export type Snapshot = {
    authority: string;
    scope: string;
    date: string;
    stage: 'draft' | 'approved' | 'notified';
    land?: string;
    road?: string;
    width?: number;
    unit?: 'm' | 'ft';
    status?: 'proposed' | 'approved' | 'under construction' | 'operational';
    ref?: string;
    source?: string;
};
export declare function compare(a: Snapshot, b: Snapshot): {
    rows: (string | undefined)[][];
    warnings: string[];
    verified: boolean;
    deltaMetres: number | null;
};
export type Locality = {
    name: string;
    district?: string;
    tahasil?: string;
};
export type Village = Locality & {
    id: string;
    district: string;
    tahasil: string;
    aliases?: string[];
};
export declare function matchLocality(listing: Locality, record: Locality, directory?: Village[]): {
    status: string;
    issues: string[];
    left: string[];
    right: string[];
    verified: boolean;
};
export type Sheet = {
    names: string[];
    cdp: string;
    number: number;
    map: string;
    gazette: string;
    scope: string;
    khata?: string;
    plots?: string[];
};
export declare function findSheets(sheets: Sheet[], mouza: string, marketing?: string, khata?: string, plot?: string): {
    rows: {
        sheet: Sheet;
        scope: string;
    }[];
    differentLabel: boolean;
    verified: boolean;
};
export {};
