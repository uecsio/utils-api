import {
  registerDecorator,
  ValidationOptions,
  ValidationArguments,
} from 'class-validator';
import { EntityTarget, ObjectLiteral } from 'typeorm';
import { IsUniqueValueConstraint, UniqueValueConstraintOptions } from './is-unique-value.constraint';

/**
 * Validates that a value is unique in the specified entity's field.
 * When updating, it excludes the current record from the uniqueness check.
 * 
 * @param entity - The TypeORM entity class to check against
 * @param field - The field name in the entity to check for uniqueness
 * @param idField - Optional field name for the ID (default: 'id')
 * @param validationOptions - Optional validation options
 * @returns A decorator function
 * 
 * @example
 * ```typescript
 * import { Page } from './entities/page.entity';
 * 
 * class CreatePageDto {
 *   @IsUniqueValue(Page, 'url')
 *   url: string;
 * }
 * 
 * class UpdatePageDto {
 *   id: number;
 *   @IsUniqueValue(Page, 'url')
 *   url: string; // Will exclude this record's ID from check
 * }
 * 
 * // With custom ID field
 * class UpdateUserDto {
 *   userId: number;
 *   @IsUniqueValue(User, 'email', 'userId')
 *   email: string;
 * }
 * ```
 */
export function IsUniqueValue(
  entity: EntityTarget<ObjectLiteral>,
  field: string,
  idField?: string,
  validationOptions?: ValidationOptions,
) {
  return function (object: Object, propertyName: string) {
    const options: UniqueValueConstraintOptions = {
      entity,
      field,
      idField,
    };

    registerDecorator({
      name: 'isUniqueValue',
      target: object.constructor,
      propertyName: propertyName,
      options: validationOptions,
      constraints: [options],
      validator: IsUniqueValueConstraint,
    });
  };
}

