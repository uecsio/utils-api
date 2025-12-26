import { Injectable } from '@nestjs/common';
import { TypeOrmCrudService } from '@dataui/crud-typeorm';
import { Repository, ObjectLiteral } from 'typeorm';

/**
 * Base TypeORM CRUD Service
 * Extends TypeOrmCrudService and adds a getRepository() method
 * for accessing the repository directly.
 * 
 * This class should be extended by all CRUD service classes
 * to provide consistent repository access across the application.
 * 
 * @template T - The entity type
 * 
 * @example
 * ```typescript
 * @Injectable()
 * export class MyEntityService extends BaseTypeOrmCrudService<MyEntity> {
 *   constructor(@InjectRepository(MyEntity) repo: Repository<MyEntity>) {
 *     super(repo);
 *   }
 * }
 * ```
 */
@Injectable()
export abstract class BaseTypeOrmCrudService<T extends ObjectLiteral> extends TypeOrmCrudService<T> {
  /**
   * Get the repository for direct access
   * This allows other services to access the repository through the CRUD service
   */
  getRepository(): Repository<T> {
    return (this as any).repo;
  }
}

