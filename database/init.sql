CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    username VARCHAR(100) UNIQUE NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS processing_history (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
    module_name VARCHAR(50) NOT NULL,
    input_image VARCHAR(500) NOT NULL,
    output_image VARCHAR(500) NOT NULL,
    processing_time FLOAT,
    resolution_before VARCHAR(50),
    resolution_after VARCHAR(50),
    psnr FLOAT,
    ssim FLOAT,
    file_size_kb FLOAT,
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_ph_module  ON processing_history(module_name);
CREATE INDEX IF NOT EXISTS idx_ph_created ON processing_history(created_at DESC);
