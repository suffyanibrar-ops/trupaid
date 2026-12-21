import assert from "node:assert/strict";
import { PgDialect } from "drizzle-orm/pg-core/dialect";
import { buildDatabaseReadinessQuery, requiredDatabaseTables } from "../src/db/readiness";

const query = new PgDialect().sqlToQuery(buildDatabaseReadinessQuery());
assert.match(query.sql, /unnest\(ARRAY\[\$1, \$2, \$3, \$4, \$5, \$6, \$7, \$8\]::text\[\]\)/);
assert.deepEqual(query.params, [...requiredDatabaseTables]);
assert.doesNotMatch(query.sql, /unnest\(\(\$1, \$2/);
console.log("Database readiness query test passed: required table names are bound as one PostgreSQL text array.");
