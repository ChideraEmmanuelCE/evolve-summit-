declare module "jsqr" {
  type InversionAttempts = "dontInvert" | "onlyInvert" | "attemptBoth" | "invertFirst";
  interface Options { inversionAttempts?: InversionAttempts; }
  interface QRCodeResult { data: string; }
  export default function jsQR(
    data: Uint8ClampedArray,
    width: number,
    height: number,
    options?: Options
  ): QRCodeResult | null;
}
