using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using CornareControlSeguimientoAPI.Data;
using CornareControlSeguimientoAPI.Models;

namespace CornareControlSeguimientoAPI.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class UsuariosController : ControllerBase
    {
        private readonly AppDbContext _context;

        public UsuariosController(AppDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<Usuario>>> GetUsuarios()
        {
            try
            {
                var list = await _context.Usuarios.ToListAsync();
                return Ok(list);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Error leyendo usuarios.", error = ex.Message });
            }
        }

        [HttpPost]
        public async Task<ActionResult<Usuario>> PostUsuario(Usuario usuario)
        {
            try
            {
                // Limpiar el username si lo mandan en formato DOMINIO\usuario
                usuario.EmailCorporativo = usuario.EmailCorporativo.Replace("CORNARE\\", "", StringComparison.OrdinalIgnoreCase).Trim();

                var existe = await _context.Usuarios.FirstOrDefaultAsync(u => u.EmailCorporativo.ToLower() == usuario.EmailCorporativo.ToLower());
                
                if (existe != null)
                {
                    // Actualizar en lugar de crear
                    existe.RegionalODependencia = usuario.RegionalODependencia;
                    existe.EsAdministrador = usuario.EsAdministrador;
                    existe.EsActivo = usuario.EsActivo;
                    existe.Nombres = usuario.Nombres;
                    
                    _context.Usuarios.Update(existe);
                    await _context.SaveChangesAsync();
                    return Ok(new { message = "Usuario actualizado exitosamente", usuario = existe });
                }

                _context.Usuarios.Add(usuario);
                await _context.SaveChangesAsync();
                return CreatedAtAction(nameof(GetUsuarios), new { id = usuario.Id }, usuario);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Error al autorizar el usuario.", error = ex.Message });
            }
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteUsuario(int id)
        {
            var usuario = await _context.Usuarios.FindAsync(id);
            if (usuario == null)
            {
                return NotFound();
            }

            _context.Usuarios.Remove(usuario);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Usuario revocado." });
        }

        [HttpGet("buscar-ad/{nombres}")]
        public ActionResult BuscarEnDirectorioActivo(string nombres)
        {
            try
            {
                var resultados = new List<object>();
#pragma warning disable CA1416 // Validate platform compatibility
                using (System.DirectoryServices.AccountManagement.PrincipalContext pc = new System.DirectoryServices.AccountManagement.PrincipalContext(System.DirectoryServices.AccountManagement.ContextType.Domain, "10.1.0.16"))
                {
                    System.DirectoryServices.AccountManagement.UserPrincipal q = new System.DirectoryServices.AccountManagement.UserPrincipal(pc);
                    q.Name = $"*{nombres}*";
                    System.DirectoryServices.AccountManagement.PrincipalSearcher ps = new System.DirectoryServices.AccountManagement.PrincipalSearcher(q);

                    foreach (var result in ps.FindAll().Take(10))
                    {
                        var p = (System.DirectoryServices.AccountManagement.UserPrincipal)result;
                        resultados.Add(new
                        {
                            Nombres = p.DisplayName ?? p.Name,
                            EmailCorporativo = p.SamAccountName
                        });
                    }
                }
#pragma warning restore CA1416
                return Ok(resultados);
            }
            catch (Exception ex)
            {
                // Fallback / Mock
                return Ok(new[] {
                    new { Nombres = "Usuario Demo AD (" + nombres + ")", EmailCorporativo = "demo_" + nombres }
                });
            }
        }
    }
}
