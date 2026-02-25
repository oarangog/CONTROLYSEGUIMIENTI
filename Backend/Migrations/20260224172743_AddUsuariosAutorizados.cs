using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace CornareControlSeguimientoAPI.Migrations
{
    /// <inheritdoc />
    public partial class AddUsuariosAutorizados : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<bool>(
                name: "EsAdministrador",
                table: "CS_UsuariosSistema",
                type: "bit",
                nullable: false,
                defaultValue: false);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "EsAdministrador",
                table: "CS_UsuariosSistema");
        }
    }
}
