# Sistema de Información de Control y Seguimiento - CORNARE

Este proyecto contiene el front-end y back-end .NET Core para reemplazar las hojas de cálculo del formato F-CS-02-1 y maestros.

## 1. Diseño y Dashboard Visual (Frontend)

El diseño se realizó siguiendo altos estándares institucionales (Glassmorphism, modo oscuro compatible, gráficos y tablero de control), adaptando la apariencia a *https://cornare.cornare.gov.co/bpiac/Paginas/Inicio.aspx*.
- Para probarlo de inmediato, ve a la carpeta: `d:\Antigravity\Control_Seguimiento\Frontend`
- Abre el archivo `index.html` directamente en Google Chrome o Edge.
- La pantalla de login admite el botón "Continuar con Google". Simula la validación de `oarangog@gmail.com` y habilita la selección de dependencia (Aguas, Bosques, Regional Valles, etc.).

## 2. Servidor .NET Core 8 Web API (Backend)

En la carpeta `d:\Antigravity\Control_Seguimiento\Backend` se encuentra todo el código C# estructurado para conectarse al servidor SQL Server en la IP **10.1.0.83 CORDBA** y listo para publicarse en **IIS CORWEB01 (10.1.0.13)**.

### Instrucciones de compilación:
Si tienes instalado el SDK de .NET en tu PC (VS Studio o VS Code con CLI), abre una terminal allí o PowerShell y ejecuta:

```powershell
cd d:\Antigravity\Control_Seguimiento\Backend
dotnet build
```

El proyecto está diseñado bajo Web API. Cuando vayas a publicarlo para pasarlo al servidor **10.1.0.13**:
```powershell
dotnet publish -c Release -r win-x64 --self-contained true
```
El `appsettings.json` está correctamente referenciado apuntando a la Cadena de Conexión de tu base de datos:
`Server=10.1.0.83\\CORDBA;Database=DB_ControlSeguimiento;Trusted_Connection=True`

### Funciones del Backend que creamos:
- **`AppDbContext.cs`**: Contexto de Entity Framework donde se mapea la tabla `CS_TramitesAmbientales` tal cual se extrajeron datos de tus Excels.
- **`TramitesController.cs`**: Endpoint para extraer "información de externo/otros sistemas", y calcular la fórmula base de días parciales para marcar Semáforos Rojos, Amarillos y Verdes guardándose directo en la DB.

**¡Todo listo para desplegar! Verifica visualmente el Frontend.** Si necesitas ajustar colores o lógica de las fórmulas en `app.js` de las Actuaciones y Tiempos, dímelo.
