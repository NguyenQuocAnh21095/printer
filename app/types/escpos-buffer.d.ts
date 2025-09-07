declare module 'escpos-buffer' {
  import { PNG } from 'pngjs';
  export function imageToRaster(png: PNG, density?: string): Buffer;
}