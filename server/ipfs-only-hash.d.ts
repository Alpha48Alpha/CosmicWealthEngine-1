declare module 'ipfs-only-hash' {
  function of(content: Buffer | string): Promise<string>;
  export default { of };
}
