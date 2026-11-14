// Adaptación de las consultas existentes al cliente PostgreSQL.
export function databaseFor(client) {
  function prepare(sql) {
    let index = 0;
    const query = sql.replace(/\?/g, () => '$' + ++index)
      .replace('SET views=views+1', sql.includes('INSERT INTO assignment_guidance') ? 'SET views=assignment_guidance.views+1' : 'SET views=guidance.views+1');
    return {
      bind(...args) {
        const execute = async () => {
          const result = await client.query(query, args);
          // PostgreSQL devuelve COUNT como int8, que pg representa como texto.
          for (const row of result.rows) {
            for (const f of result.fields || []) {
              if (f.dataTypeID === 20 && row[f.name] !== null) row[f.name] = Number(row[f.name]);
            }
          }
          return result;
        };
        return {
          async run() { const r = await execute(); return {meta:{changes:r.rowCount}}; },
          async first() { return (await execute()).rows[0] || null; },
          async all() { return {results:(await execute()).rows}; },
        };
      },
    };
  }
  return {prepare, async batch(statements) {
    const results = [];
    for (const statement of statements) results.push(await statement.run());
    return results;
  }};
}
export async function withTransaction(pool, operation) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    // Serializa los registros para conservar los límites de intentos y versiones.
    await client.query('SELECT pg_advisory_xact_lock(912018)');
    const response = await operation(databaseFor(client));
    await client.query(response.status >= 400 ? 'ROLLBACK' : 'COMMIT');
    return response;
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally { client.release(); }
}
