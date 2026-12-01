using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace BinodShopZone.API.Migrations;

/// <inheritdoc />
public partial class _20261201042156_AddImageUrlToOrderItems : Migration
{
    /// <inheritdoc />
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.AddColumn<string>(
            name: "ImageUrl",
            table: "OrderItems",
            type: "nvarchar(2048)",
            maxLength: 2048,
            nullable: false,
            defaultValue: "");
    }

    /// <inheritdoc />
    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropColumn(
            name: "ImageUrl",
            table: "OrderItems");
    }
}
