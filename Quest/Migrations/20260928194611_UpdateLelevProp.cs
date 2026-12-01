using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Quest.Migrations
{
    /// <inheritdoc />
    public partial class UpdateLelevProp : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<int>(
                name: "ComputerCount",
                table: "Levels",
                type: "integer",
                nullable: false,
                defaultValue: 0);

            migrationBuilder.AddColumn<int>(
                name: "DesksCount",
                table: "Levels",
                type: "integer",
                nullable: false,
                defaultValue: 0);

            migrationBuilder.AddColumn<string>(
                name: "ThemeColor",
                table: "Levels",
                type: "text",
                nullable: false,
                defaultValue: "");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "ComputerCount",
                table: "Levels");

            migrationBuilder.DropColumn(
                name: "DesksCount",
                table: "Levels");

            migrationBuilder.DropColumn(
                name: "ThemeColor",
                table: "Levels");
        }
    }
}
