using Microsoft.EntityFrameworkCore;
using CornareControlSeguimientoAPI.Models;

namespace CornareControlSeguimientoAPI.Data
{
    public class AppDbContext : DbContext
    {
        public AppDbContext(DbContextOptions<AppDbContext> options) : base(options)
        {
        }

        public DbSet<Tramite> Tramites { get; set; }
        public DbSet<Usuario> Usuarios { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);
            
            // Schema definitions matching CORNARE's tracking grid format
            modelBuilder.Entity<Tramite>(entity =>
            {
                entity.HasKey(e => e.Id);
                entity.Property(e => e.Expediente).IsRequired().HasMaxLength(50);
                entity.Property(e => e.Radicado).HasMaxLength(50);
                entity.Property(e => e.Dependencia).HasMaxLength(150);
                entity.Property(e => e.EstadoSemaforo).HasMaxLength(20);
                // The table name mapping for SQL server DB on CORDBA
                entity.ToTable("CS_TramitesAmbientales");
            });

            modelBuilder.Entity<Usuario>(entity =>
            {
                entity.HasKey(e => e.Id);
                entity.Property(e => e.EmailCorporativo).IsRequired().HasMaxLength(100);
                entity.ToTable("CS_UsuariosSistema");
            });
        }
    }
}
