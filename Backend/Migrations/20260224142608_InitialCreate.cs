using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace CornareControlSeguimientoAPI.Migrations
{
    /// <inheritdoc />
    public partial class InitialCreate : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "CS_TramitesAmbientales",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    Expediente = table.Column<string>(type: "nvarchar(50)", maxLength: 50, nullable: false),
                    Radicado = table.Column<string>(type: "nvarchar(50)", maxLength: 50, nullable: false),
                    FechaRadicado = table.Column<DateTime>(type: "datetime2", nullable: true),
                    Permiso = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    Dependencia = table.Column<string>(type: "nvarchar(150)", maxLength: 150, nullable: false),
                    TecnicoAbogadoAsignado = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    Municipio = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    ActividadEconomica = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    TiempoParcial1 = table.Column<int>(type: "int", nullable: false),
                    TiempoParcial2 = table.Column<int>(type: "int", nullable: false),
                    TiempoTotal = table.Column<int>(type: "int", nullable: false),
                    Observaciones = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    EstadoSemaforo = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                    CreadoEn = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_CS_TramitesAmbientales", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "CS_UsuariosSistema",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    EmailCorporativo = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false),
                    Nombres = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    RegionalODependencia = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    EsActivo = table.Column<bool>(type: "bit", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_CS_UsuariosSistema", x => x.Id);
                });
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "CS_TramitesAmbientales");

            migrationBuilder.DropTable(
                name: "CS_UsuariosSistema");
        }
    }
}
