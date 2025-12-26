import { Injectable } from '@nestjs/common';
import transliterate from 'translit-rus-eng';
import type { FindOneOptions, FindOptionsWhere, ObjectLiteral, Repository } from 'typeorm';
import { Not } from 'typeorm';

export type FindableRepository<TEntity extends ObjectLiteral> = Pick<Repository<TEntity>, 'findOne'>;

export type GenerateUrlOptions<TEntity extends ObjectLiteral> = {
  /** Additional look-up criteria to satisfy when checking for duplicates. */
  extraCondition?: FindOptionsWhere<TEntity>;
  /** ID of the entity to exclude from uniqueness check (useful when updating) */
  excludeId?: number | string;
  /** Override the number of attempts before giving up (defaults to 100). */
  maxAttempts?: number;
};

const DEFAULT_MAX_ATTEMPTS = 100;
const DEFAULT_URL_FIELD = 'url';

@Injectable()
export class UrlGeneratorService {
  /**
   * Generate a unique slug for the given base value by transliterating the string
   * and checking the repository for collisions. If a collision occurs, the slug is
   * suffixed with an incrementing numeric counter (e.g. `slug`, `slug-1`, `slug-2`).
   */
  async generateUrl<TEntity extends ObjectLiteral>(
    urlField: string = DEFAULT_URL_FIELD,
    baseValue: string,
    repository: FindableRepository<TEntity>,
    options: GenerateUrlOptions<TEntity> = {},
  ): Promise<string> {
    if (!baseValue?.trim()) {
      throw new Error('Base value is required to generate URL');
    }

    let candidate = this.createSlug(baseValue);
    const maxAttempts = options.maxAttempts ?? DEFAULT_MAX_ATTEMPTS;

    for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
      const where = this.buildWhere(urlField, candidate, options.extraCondition, options.excludeId);
      const findOptions = { where } as FindOneOptions<TEntity>;
      const existing = await repository.findOne(findOptions);

      if (!existing) {
        return candidate;
      }

      candidate = this.incrementUrlIndex(candidate);
    }

    throw new Error('Unable to generate a unique URL after maximum attempts');
  }

  /** Convert an arbitrary string into a URL-friendly slug. */
  private createSlug(value: string): string {
    const transliterated = transliterate(value, { slug: true });
    return transliterated.toLowerCase().replace(/_/g, '-');
  }

  /** Merge the desired slug value with any additional matching conditions. */
  private buildWhere<TEntity extends ObjectLiteral>(
    urlField: string,
    candidate: string,
    extraCondition: FindOptionsWhere<TEntity> | undefined,
    excludeId?: number | string,
  ): FindOptionsWhere<TEntity> {
    const baseCondition = (extraCondition ?? {}) as FindOptionsWhere<TEntity>;
    const where: FindOptionsWhere<TEntity> = {
      ...baseCondition,
      [urlField]: candidate,
    } as FindOptionsWhere<TEntity>;

    // Exclude the current entity ID when updating
    if (excludeId !== undefined) {
      (where as any).id = Not(excludeId);
    }

    return where;
  }

  /** Increment the trailing numeric counter for a slug, or append `-1` if absent. */
  private incrementUrlIndex(url: string): string {
    const parts = url.split('-');
    const last = parts[parts.length - 1];
    const numeric = Number.parseInt(last, 10);

    if (Number.isNaN(numeric)) {
      return `${url}-1`;
    }

    parts[parts.length - 1] = String(numeric + 1);
    return parts.join('-');
  }
}
 