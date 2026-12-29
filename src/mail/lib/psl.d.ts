declare module "psl" {
  const psl: { get(domain: string): string | null; isValid(domain: string): boolean };
  export default psl;
}
