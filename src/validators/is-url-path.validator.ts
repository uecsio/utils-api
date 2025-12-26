import {
  registerDecorator,
  ValidationOptions,
  ValidationArguments,
} from 'class-validator';

/**
 * Validates that a string is a valid URL path (without protocol and domain).
 * Allows: alphanumeric characters, hyphens, underscores, forward slashes, and periods.
 * 
 * @param validationOptions - Optional validation options
 * @returns A decorator function
 * 
 * @example
 * ```typescript
 * class MyDto {
 *   @IsUrlPath()
 *   url: string;
 * }
 * ```
 */
export function IsUrlPath(validationOptions?: ValidationOptions) {
  return function (object: Object, propertyName: string) {
    registerDecorator({
      name: 'isUrlPath',
      target: object.constructor,
      propertyName: propertyName,
      options: validationOptions,
      validator: {
        validate(value: any, args: ValidationArguments) {
          if (typeof value !== 'string') {
            return false;
          }
          // Valid URL path characters: alphanumeric, hyphens, underscores, forward slashes, periods
          const urlPathRegex = /^[a-zA-Z0-9\-_\/.]+$/;
          return urlPathRegex.test(value);
        },
        defaultMessage(args: ValidationArguments) {
          return 'URL path can only contain alphanumeric characters, hyphens, underscores, forward slashes, and periods';
        },
      },
    });
  };
}

