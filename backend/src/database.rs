use sqlx::{postgres::PgPoolOptions, Pool, Postgres};
use std::env;
use tracing::{info, error};

#[derive(Clone)]
pub struct Database {
    #[allow(dead_code)] // Reserved for future query implementation
    pub pool: Pool<Postgres>,
}

impl Database {
    /// Establishes connection to PostgreSQL and executes startup migrations.
    pub async fn initialize() -> Result<Self, sqlx::Error> {
        let database_url = env::var("DATABASE_URL")
            .expect("Environment variable DATABASE_URL is not set.");

        // Configure connection pool limits for performance stability
        let pool = PgPoolOptions::new()
            .max_connections(10)
            .acquire_timeout(std::time::Duration::from_secs(3))
            .connect(&database_url)
            .await?;

        info!("PostgreSQL Connection Pool established.");

        Self::run_migrations(&pool).await?;

        Ok(Self { pool })
    }

    /// Reads schema.sql and executes commands sequentially.
    async fn run_migrations(pool: &Pool<Postgres>) -> Result<(), sqlx::Error> {
        let schema = include_str!("../schema.sql");
        
        // SQLx does not support multiple statements per query natively in all drivers,
        // so we split by semicolon to ensure compatibility.
        for statement in schema.split(';') {
            let sql = statement.trim();
            if !sql.is_empty() {
                sqlx::query(sql).execute(pool).await.map_err(|e| {
                    error!("Migration failed on statement: {}. Error: {}", sql, e);
                    e
                })?;
            }
        }
        
        info!("Database schema migrations applied successfully.");
        Ok(())
    }
}