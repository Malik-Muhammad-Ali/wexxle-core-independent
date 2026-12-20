declare module "node:fs" {
  export const appendFileSync: (
    path: string,
    data: string,
    encoding: "utf8"
  ) => void;
  export const existsSync: (path: string) => boolean;
  export const mkdirSync: (
    path: string,
    options: { readonly recursive: true }
  ) => void;
  export const readFileSync: (path: string, encoding: "utf8") => string;
}

declare module "node:path" {
  export const dirname: (path: string) => string;
}
