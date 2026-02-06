# Part 2: Schema Mapping - User & Product ERD


```sql
CREATE TABLE User (
    id INT PRIMARY KEY AUTO_INCREMENT,
    firstName VARCHAR(255),
    lastName VARCHAR(255),
    userName VARCHAR(255),
    email VARCHAR(255),
    password VARCHAR(255),
    phone VARCHAR(20),
    role VARCHAR(50)
);

CREATE TABLE Product (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(255),
    stock INT,
    price DECIMAL(10,2),
    isDeleted BOOLEAN,
    userId INT,
    FOREIGN KEY (userId) REFERENCES User(id)
);
```
