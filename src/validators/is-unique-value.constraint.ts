import {
  ValidatorConstraint,
  ValidatorConstraintInterface,
  ValidationArguments,
} from 'class-validator';
import { Injectable } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource, ObjectLiteral, EntityTarget } from 'typeorm';

export interface UniqueValueConstraintOptions {
  entity: EntityTarget<ObjectLiteral>;
  field: string;
  idField?: string; // Field name for the ID (default: 'id')
}

@ValidatorConstraint({ name: 'isUniqueValue', async: true })
@Injectable()
export class IsUniqueValueConstraint implements ValidatorConstraintInterface {
  constructor(@InjectDataSource() private readonly dataSource: DataSource) {}

  async validate(value: any, args: ValidationArguments): Promise<boolean> {
    // If value is not provided (optional field), skip validation
    if (value === null || value === undefined) {
      return true;
    }

    // Get the constraint options from the decorator
    const options = args.constraints[0] as UniqueValueConstraintOptions;
    if (!options || !options.entity || !options.field) {
      return false;
    }

    // Get the object being validated (the DTO)
    const object = args.object as any;
    
    // Get the repository for the entity
    const repository = this.dataSource.getRepository(options.entity);
    
    // Get the table name from the entity metadata
    const tableName = repository.metadata.tableName;
    const alias = 'entity';
    
    // Build the query to check for uniqueness
    const queryBuilder = repository
      .createQueryBuilder(alias)
      .where(`${alias}.${options.field} = :value`, { value });

    // If updating, exclude the current record's ID
    const idField = options.idField || 'id';
    const excludeId = object[idField] || object['id'];
    
    if (excludeId !== null && excludeId !== undefined) {
      queryBuilder.andWhere(`${alias}.${idField} != :excludeId`, { excludeId });
    }

    const existing = await queryBuilder.getOne();
    
    return !existing; // Return true if no record exists (value is unique)
  }

  defaultMessage(args: ValidationArguments): string {
    const options = args.constraints[0] as UniqueValueConstraintOptions;
    const fieldName = options?.field || 'value';
    return `${fieldName} must be unique`;
  }
}

