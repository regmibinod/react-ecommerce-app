using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace BinodShopZone.API.Migrations;

/// <inheritdoc />
public partial class _20261130130505_AddPromotionBanners : Migration
{
    /// <inheritdoc />
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.CreateTable(
            name: "PromotionBanners",
            columns: table => new
            {
                Id = table.Column<int>(type: "int", nullable: false)
                    .Annotation("SqlServer:Identity", "1, 1"),
                Title = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false),
                Description = table.Column<string>(type: "nvarchar(500)", maxLength: 500, nullable: false),
                DesktopImageUrl = table.Column<string>(type: "nvarchar(2048)", maxLength: 2048, nullable: false),
                MobileImageUrl = table.Column<string>(type: "nvarchar(2048)", maxLength: 2048, nullable: false),
                ButtonText = table.Column<string>(type: "nvarchar(50)", maxLength: 50, nullable: false),
                ButtonLink = table.Column<string>(type: "nvarchar(500)", maxLength: 500, nullable: false),
                IsActive = table.Column<bool>(type: "bit", nullable: false),
                DisplayOrder = table.Column<int>(type: "int", nullable: false),
                CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_PromotionBanners", x => x.Id);
            });
    }

    /// <inheritdoc />
    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropTable(
            name: "PromotionBanners");
    }
}
