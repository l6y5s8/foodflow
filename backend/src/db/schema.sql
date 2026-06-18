-- Run this once against your Azure SQL Database to create the Southern Spice schema.
-- e.g. via Azure Data Studio, SSMS, sqlcmd, or the Azure Portal Query Editor.

IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'SouthernMenuItems')
BEGIN
    CREATE TABLE SouthernMenuItems (
        Id            INT IDENTITY(1,1) PRIMARY KEY,
        Name          NVARCHAR(100)   NOT NULL,
        Description   NVARCHAR(500)   NULL,
        Price         DECIMAL(6,2)    NOT NULL,
        Category      NVARCHAR(50)    NOT NULL,
        IsAvailable   BIT             NOT NULL DEFAULT 1,
        CreatedAt     DATETIME2       NOT NULL DEFAULT SYSUTCDATETIME()
    );
END;

IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'SouthernOrders')
BEGIN
    CREATE TABLE SouthernOrders (
        Id          INT IDENTITY(1,1) PRIMARY KEY,
        CustomerName NVARCHAR(100)   NOT NULL,
        Phone        NVARCHAR(30)    NOT NULL,
        PickupTime   NVARCHAR(30)    NOT NULL,
        Notes        NVARCHAR(1000)  NULL,
        Subtotal     DECIMAL(8,2)    NOT NULL,
        Tax          DECIMAL(8,2)    NOT NULL,
        Total        DECIMAL(8,2)    NOT NULL,
        Status       NVARCHAR(30)    NOT NULL DEFAULT 'received',
        CreatedAt    DATETIME2       NOT NULL DEFAULT SYSUTCDATETIME()
    );
END;

IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'SouthernOrderItems')
BEGIN
    CREATE TABLE SouthernOrderItems (
        Id          INT IDENTITY(1,1) PRIMARY KEY,
        OrderId     INT             NOT NULL,
        MenuItemId  INT             NOT NULL,
        ItemName    NVARCHAR(100)   NOT NULL,
        Quantity    INT             NOT NULL,
        UnitPrice   DECIMAL(6,2)    NOT NULL,
        LineTotal   DECIMAL(8,2)    NOT NULL,
        CONSTRAINT FK_SouthernOrderItems_SouthernOrders
            FOREIGN KEY (OrderId) REFERENCES SouthernOrders(Id),
        CONSTRAINT FK_SouthernOrderItems_SouthernMenuItems
            FOREIGN KEY (MenuItemId) REFERENCES SouthernMenuItems(Id)
    );
END;
