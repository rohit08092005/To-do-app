
-- Create the database
CREATE DATABASE IF NOT EXISTS todo_db;

-- Use the database
USE todo_db;

--Create the tasks table
CREATE TABLE IF NOT EXISTS tasks (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    status ENUM('pending', 'completed') DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Sample data is isnrted
INSERT INTO tasks (title, description, status) VALUES
('Buy groceries', 'Milk, eggs, bread, butter', 'pending'),
('Read a book', 'Finish reading Atomic Habits', 'pending'),
('Morning workout', '30 mins cardio + stretching', 'completed');