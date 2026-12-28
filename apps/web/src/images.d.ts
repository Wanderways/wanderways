/** A picture imported with `with { loader: 'dataurl' }`, written in the code as an address. */
declare module '*.webp' {
  const address: string;
  export default address;
}
