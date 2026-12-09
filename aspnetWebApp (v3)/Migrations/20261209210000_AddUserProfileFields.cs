using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace aspnetWebApp.Migrations;

public partial class AddUserProfileFields : Migration
{
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.AddColumn<string>(
            name: "DisplayName",
            table: "AspNetUsers",
            type: "TEXT",
            nullable: false,
            defaultValue: "");

        migrationBuilder.AddColumn<string>(
            name: "AvatarPath",
            table: "AspNetUsers",
            type: "TEXT",
            nullable: true);

        migrationBuilder.AddColumn<DateTimeOffset>(
            name: "RegisteredAt",
            table: "AspNetUsers",
            type: "TEXT",
            nullable: false,
            defaultValue: new DateTimeOffset(2026, 12, 9, 0, 0, 0, TimeSpan.Zero));
    }

    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropColumn(name: "DisplayName", table: "AspNetUsers");
        migrationBuilder.DropColumn(name: "AvatarPath", table: "AspNetUsers");
        migrationBuilder.DropColumn(name: "RegisteredAt", table: "AspNetUsers");
    }
}
