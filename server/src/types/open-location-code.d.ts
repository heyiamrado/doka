declare module 'open-location-code' {
  type Area = { latitudeCenter: number; longitudeCenter: number };

  export class OpenLocationCode {
    isValid(code: string): boolean;
    isFull(code: string): boolean;
    isShort(code: string): boolean;
    decode(code: string): Area;
    recoverNearest(code: string, latitude: number, longitude: number): string;
  }
}
