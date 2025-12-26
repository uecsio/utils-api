# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.0.1] - 2025-12-26

### Added

- **BaseTypeOrmCrudService**: Base class that extends `TypeOrmCrudService` from `@dataui/crud-typeorm` with added `getRepository()` method for direct repository access
- **UrlGeneratorService**: Service for generating unique URL-friendly slugs from strings
  - Supports transliteration for Cyrillic characters
  - Automatic collision detection and numeric suffix generation (e.g., `slug-1`, `slug-2`)
  - Configurable exclude ID for update operations
  - Configurable maximum attempts and additional WHERE conditions
- **@IsUrlPath()**: Custom validator decorator for validating URL path segments
  - Allows alphanumeric characters, hyphens, underscores, forward slashes, and periods
  - Validates format without protocol and domain
- **@IsUniqueValue()**: Custom validator decorator for database uniqueness validation
  - Supports entity-level uniqueness checking
  - Automatically excludes current record ID when updating
  - Configurable ID field name
- **IsUniqueValueConstraint**: Validator constraint class for `@IsUniqueValue()` decorator
  - Requires TypeORM DataSource injection
  - Async validation support

### Dependencies

- `@nestjs/common`: ^11.1.6
- `translit-rus-eng`: ^2.0.0

### Peer Dependencies

- `typeorm`: ^0.3.26
- `class-validator`: ^0.14.0
- `@nestjs/typeorm`: ^11.0.0
- `@dataui/crud-typeorm`: ^5.3.4

---

## [0.0.2] - 2025-12-26

### Changed

- Updated README.md with comprehensive documentation
- Added CHANGELOG.md for version tracking

### Documentation

- Complete usage examples for all services and validators
- Installation instructions and peer dependencies documentation
- Module setup examples

## [Unreleased]

### Planned

- Additional utility services and helpers
- Enhanced validation decorators
- Performance optimizations

