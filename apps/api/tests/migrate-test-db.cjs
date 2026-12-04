const { Pool } = require('pg');
const { drizzle } = require('drizzle-orm/node-postgres');
const { migrate } = require('drizzle-orm/node-postgres/migrator');

async function main() {
  const connectionString =
    'postgres://postgres@127.0.0.1:5432/sisaf_v5_validation';

  const target = new URL(connectionString);

  if (
    target.hostname !== '127.0.0.1' ||
    target.port !== '5432' ||
    target.pathname !== '/sisaf_v5_validation' ||
    target.username !== 'postgres'
  ) {
    throw new Error('DESTINO_TESTE_INVALIDO');
  }

  const pool = new Pool({
    connectionString,
    ssl: false,
    connectionTimeoutMillis: 10000,
  });

  try {
    const result = await pool.query(
      'SELECT current_database() AS database'
    );

    if (
      result.rows[0]?.database !== 'sisaf_v5_validation'
    ) {
      throw new Error('BANCO_TESTE_INESPERADO');
    }

    const db = drizzle(pool);

    await migrate(db, {
      migrationsFolder: './drizzle-core',
      migrationsSchema: 'drizzle',
      migrationsTable: '__sisaf_core_migrations',
    });

    console.log('SISAF_TEST_MIGRATIONS_OK');
  } finally {
    await pool.end();
  }
}

main().catch((error) => {
  console.error(
    'TEST_MIGRATION_ERROR=' +
    (error.code || error.message)
  );
  process.exitCode = 1;
});
