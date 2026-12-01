using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace BinodShopZone.API.Migrations;

/// <inheritdoc />
public partial class _20261130112747_AddProductCategoryRelationship : Migration
{
    /// <inheritdoc />
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.AddColumn<int>(
            name: "CategoryId",
            table: "Products",
            type: "int",
            nullable: true);

        migrationBuilder.CreateIndex(
            name: "IX_Products_CategoryId",
            table: "Products",
            column: "CategoryId");

        // Create category records from existing product category names.
        migrationBuilder.Sql(@"
    INSERT INTO [Categories] ([Name], [Description], [ImageUrl])
    SELECT DISTINCT
        LTRIM(RTRIM([Category])),
        N'',
        N''
    FROM [Products]
    WHERE [Category] IS NOT NULL
      AND LTRIM(RTRIM([Category])) <> N''
      AND NOT EXISTS
      (
          SELECT 1
          FROM [Categories] c
          WHERE c.[Name] = LTRIM(RTRIM([Products].[Category]))
      );
");

        // Connect existing products to their corresponding categories.
        migrationBuilder.Sql(@"
    UPDATE p
    SET p.[CategoryId] = c.[Id]
    FROM [Products] p
    INNER JOIN [Categories] c
        ON c.[Name] = LTRIM(RTRIM(p.[Category]))
    WHERE p.[CategoryId] IS NULL;
");

        migrationBuilder.AddForeignKey(
            name: "FK_Products_Categories_CategoryId",
            table: "Products",
            column: "CategoryId",
            principalTable: "Categories",
            principalColumn: "Id",
            onDelete: ReferentialAction.Restrict);
    }

    /// <inheritdoc />
    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropForeignKey(
            name: "FK_Products_Categories_CategoryId",
            table: "Products");

        migrationBuilder.DropIndex(
            name: "IX_Products_CategoryId",
            table: "Products");

        migrationBuilder.DropColumn(
            name: "CategoryId",
            table: "Products");
    }
}
