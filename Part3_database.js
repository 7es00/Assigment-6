const mysql = require('mysql2/promise');

const dbConfig = {
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'retail_store_db'
};

let connection;

async function connect() {
    const temp = await mysql.createConnection({ host: dbConfig.host, user: dbConfig.user, password: dbConfig.password });
    await temp.query(`CREATE DATABASE IF NOT EXISTS \`${dbConfig.database}\``);
    await temp.end();
    connection = await mysql.createConnection(dbConfig);
}

async function run(query, desc) {
    console.log('\n' + desc);
    const [res] = await connection.query(query);
    if (Array.isArray(res) && res.length > 0) console.table(res);
    else if (res.affectedRows !== undefined) console.log('Rows affected:', res.affectedRows);
    return res;
}

async function main() {
    await connect();
    console.log('Connected to', dbConfig.database);

    await run(`CREATE TABLE IF NOT EXISTS Suppliers (
        SupplierID INT AUTO_INCREMENT PRIMARY KEY,
        SupplierName TEXT,
        ContactNumber TEXT
    )`, 'Task 1: Create Suppliers');

    await run(`CREATE TABLE IF NOT EXISTS Products (
        ProductID INT AUTO_INCREMENT PRIMARY KEY,
        ProductName TEXT,
        Price DECIMAL(10,2),
        StockQuantity INT,
        SupplierID INT,
        FOREIGN KEY (SupplierID) REFERENCES Suppliers(SupplierID)
    )`, 'Task 1: Create Products');

    await run(`CREATE TABLE IF NOT EXISTS Sales (
        SaleID INT AUTO_INCREMENT PRIMARY KEY,
        ProductID INT,
        QuantitySold INT,
        SaleDate DATE,
        FOREIGN KEY (ProductID) REFERENCES Products(ProductID)
    )`, 'Task 1: Create Sales');

    await run(`ALTER TABLE Products ADD COLUMN Category TEXT`, 'Task 2: Add Category');
    await run(`ALTER TABLE Products DROP COLUMN Category`, 'Task 3: Remove Category');
    await run(`ALTER TABLE Suppliers MODIFY COLUMN ContactNumber VARCHAR(15)`, 'Task 4: ContactNumber VARCHAR(15)');
    await run(`ALTER TABLE Products MODIFY COLUMN ProductName TEXT NOT NULL`, 'Task 5: ProductName NOT NULL');

    await run(`INSERT INTO Suppliers (SupplierName, ContactNumber) VALUES ('FreshFoods', '01001234567')`, 'Task 6a: Insert supplier');
    const [sup] = await connection.query(`SELECT SupplierID FROM Suppliers WHERE SupplierName = 'FreshFoods'`);
    const sid = sup[0].SupplierID;
    await run(`INSERT INTO Products (ProductName, Price, StockQuantity, SupplierID) VALUES ('Milk', 15.00, 50, ${sid}), ('Bread', 10.00, 30, ${sid}), ('Eggs', 20.00, 40, ${sid})`, 'Task 6b: Insert products');
    const [prod] = await connection.query(`SELECT ProductID FROM Products WHERE ProductName = 'Milk'`);
    await run(`INSERT INTO Sales (ProductID, QuantitySold, SaleDate) VALUES (${prod[0].ProductID}, 2, '2025-05-20')`, 'Task 6c: Insert sale');

    await run(`UPDATE Products SET Price = 25.00 WHERE ProductName = 'Bread'`, 'Task 7: Update Bread price');
    await run(`DELETE FROM Products WHERE ProductName = 'Eggs'`, 'Task 8: Delete Eggs');

    await run(`SELECT p.ProductID, p.ProductName, COALESCE(SUM(s.QuantitySold), 0) AS TotalQuantitySold FROM Products p LEFT JOIN Sales s ON p.ProductID = s.ProductID GROUP BY p.ProductID, p.ProductName`, 'Task 9: Total quantity sold per product');
    await run(`SELECT ProductID, ProductName, StockQuantity FROM Products ORDER BY StockQuantity DESC LIMIT 1`, 'Task 10: Highest stock');
    await run(`SELECT * FROM Suppliers WHERE SupplierName LIKE 'F%'`, 'Task 11: Suppliers starting with F');
    await run(`SELECT p.* FROM Products p LEFT JOIN Sales s ON p.ProductID = s.ProductID WHERE s.SaleID IS NULL`, 'Task 12: Products never sold');
    await run(`SELECT s.SaleID, p.ProductName, s.QuantitySold, s.SaleDate FROM Sales s JOIN Products p ON s.ProductID = p.ProductID`, 'Task 13: Sales with product name and date');

    await run(`CREATE USER IF NOT EXISTS 'store_manager'@'localhost' IDENTIFIED BY 'manager_pass'`, 'Task 14: Create user');
    await run(`GRANT SELECT, INSERT, UPDATE ON retail_store_db.* TO 'store_manager'@'localhost'`, 'Task 14: Grant SELECT, INSERT, UPDATE');
    await run(`FLUSH PRIVILEGES`, 'Flush');
    await run(`REVOKE UPDATE ON retail_store_db.* FROM 'store_manager'@'localhost'`, 'Task 15: Revoke UPDATE');
    await run(`FLUSH PRIVILEGES`, 'Flush');
    await run(`GRANT DELETE ON retail_store_db.Sales TO 'store_manager'@'localhost'`, 'Task 16: Grant DELETE on Sales');
    await run(`FLUSH PRIVILEGES`, 'Flush');

    console.log('\nAll tasks done.');
    await connection.end();
}

main().catch(err => { console.error(err); process.exit(1); });
