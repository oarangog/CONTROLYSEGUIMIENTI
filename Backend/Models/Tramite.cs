using System;

namespace CornareControlSeguimientoAPI.Models
{
    public class Tramite
    {
        public int Id { get; set; }
        public string Expediente { get; set; } = string.Empty;
        public string Radicado { get; set; } = string.Empty;
        public DateTime? FechaRadicado { get; set; }
        
        // Metadata required by F-CS-02-1
        public string Permiso { get; set; } = string.Empty;
        public string Dependencia { get; set; } = string.Empty;
        public string TecnicoAbogadoAsignado { get; set; } = string.Empty;
        public string Municipio { get; set; } = string.Empty;
        public string ActividadEconomica { get; set; } = string.Empty;

        // Tiempos de control calculados a partir de formulas (11 dias, 3 dias, 14 dias etc)
        public int TiempoParcial1 { get; set; }
        public int TiempoParcial2 { get; set; }
        public int TiempoTotal { get; set; }

        public string Observaciones { get; set; } = string.Empty;

        // Indicadores (Verde, Amarillo, Rojo) precalculados en DB
        public string EstadoSemaforo { get; set; } = "Verde"; 
        
        public DateTime CreadoEn { get; set; } = DateTime.UtcNow;
    }

    public class Usuario
    {
        public int Id { get; set; }
        public string EmailCorporativo { get; set; } = string.Empty;
        public string Nombres { get; set; } = string.Empty;
        public string RegionalODependencia { get; set; } = string.Empty;
        public bool EsActivo { get; set; } = true;
        public bool EsAdministrador { get; set; } = false;
    }
}
