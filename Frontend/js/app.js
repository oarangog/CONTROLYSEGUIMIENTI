document.addEventListener('DOMContentLoaded', () => {
    // Theme Switch
    const themeToggle = document.getElementById('theme-toggle');
    const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    if (systemPrefersDark) {
        document.documentElement.setAttribute('data-theme', 'dark');
        themeToggle.checked = true;
    }
    themeToggle.addEventListener('change', function () {
        if (this.checked) {
            document.documentElement.setAttribute('data-theme', 'dark');
        } else {
            document.documentElement.removeAttribute('data-theme');
        }
    });

    // Sidebar Navigation
    const toggleBtn = document.getElementById('toggle-sidebar');
    const sidebar = document.getElementById('sidebar');
    toggleBtn.addEventListener('click', () => {
        if (window.innerWidth > 768) {
            sidebar.classList.toggle('collapsed');
        } else {
            sidebar.classList.toggle('mobile-open');
        }
    });

    // View Switching
    const navItems = document.querySelectorAll('.sidebar-nav li:not(.logout-btn)');
    const views = document.querySelectorAll('.view');
    navItems.forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            const viewName = item.getAttribute('data-view');

            navItems.forEach(nav => nav.classList.remove('active'));
            item.classList.add('active');

            views.forEach(view => {
                view.classList.remove('active-view');
                if (view.id === `view-${viewName}`) {
                    view.classList.add('active-view');
                }
            });
            if (window.innerWidth <= 768) sidebar.classList.remove('mobile-open');
        });
    });

    // ========= NUEVA CONSTANTE GLOBAL DE RUTA =========
    // Restableciendo la ruta absoluta HTTPS correcta al Servidor Producción (El puerto 443 proxy inverso está en este dominio)
    const baseUrlAPI = 'https://controlyseguimiento.cornare.gov.co/api/tramites';

    // Login logic
    const btnGoogleLogin = document.getElementById('btn-google-login');
    const dependenciaSelectorGroup = document.getElementById('dependencia-selector-group');
    const btnEnterApp = document.getElementById('btn-enter-app');
    const loginOverlay = document.getElementById('login-overlay');
    const userRegion = document.getElementById('user-region');
    const userNameDisplay = document.getElementById('user-name');

    // Almacenamiento de rol
    let currentUserEmail = '';
    let isUserAdmin = false;

    // Lógica para Cerrar Sesión
    const logoutBtn = document.querySelector('.logout-btn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', (e) => {
            e.preventDefault();
            currentUserEmail = '';
            isUserAdmin = false;
            window.location.reload();
        });
    }

    btnGoogleLogin.addEventListener('click', () => {

        const emailInput = document.getElementById('mock-email');
        const passInput = document.getElementById('mock-password');

        if (emailInput) currentUserEmail = emailInput.value.trim().toLowerCase();
        const pwd = passInput ? passInput.value : '';

        if (!currentUserEmail || !pwd) {
            alert("⚠️ Debes digitar tu Usuario CORNARE y tu clave de red para ingresar al sistema.");
            return;
        }

        btnGoogleLogin.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Conectando al Servidor 10.1.0.16...';
        btnGoogleLogin.disabled = true;

        // Validar contraseña llamando a la API en C#
        fetch(`${baseUrlAPI}/login-ad`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username: currentUserEmail, password: pwd })
        })
            .then(res => res.json())
            .then(authResult => {
                if (!authResult.success) {
                    // Directorio Activo rechazó credenciales
                    alert(authResult.message || "Usuario o clave incorrecta.");
                    btnGoogleLogin.innerHTML = '<i class="fas fa-sign-in-alt"></i> Iniciar Sesión en Control y Seguimiento';
                    btnGoogleLogin.disabled = false;
                    return;
                }

                // --- CREDENCIALES APROBADAS POR EL ACTIVE DIRECTORY ---

                isUserAdmin = authResult.isAdmin;
                const dependenciaAsignada = authResult.dependencia;

                btnGoogleLogin.innerHTML = '<i class="fas fa-check"></i> ' + authResult.message;

                setTimeout(() => {
                    btnGoogleLogin.style.display = 'none';
                    if (emailInput) emailInput.parentElement.style.display = 'none'; // ocultar input
                    if (passInput) passInput.parentElement.style.display = 'none'; // ocultar input

                    dependenciaSelectorGroup.style.display = 'block';

                    // Mostrar pestaña de usuarios solo si es admin
                    const tabUsers = document.getElementById('tab-users');
                    if (isUserAdmin && tabUsers) tabUsers.style.display = 'block';

                    // Restringir ingreso a dependencias si no es admin
                    const dependenciaSelect = document.getElementById('dependencia-login');
                    if (!isUserAdmin) {
                        dependenciaSelect.disabled = true; // Bloqueado, solo ingresa a su propia dependencia de rol
                        dependenciaSelect.style.backgroundColor = '#eef0ee';
                        dependenciaSelect.style.cursor = 'not-allowed';

                        // Si trae dependencia desde la BD usar esa
                        if (dependenciaAsignada) {
                            dependenciaSelect.value = dependenciaAsignada;
                        } else {
                            // Tratar de deducir de su correo a dónde pertenece (Lógica adaptable remanente)
                            if (currentUserEmail.includes('agua')) dependenciaSelect.value = 'Aguas';
                            else if (currentUserEmail.includes('bosque')) dependenciaSelect.value = 'Bosques';
                            else if (currentUserEmail.includes('aire')) dependenciaSelect.value = 'Aire';
                            else if (currentUserEmail.includes('paramo')) dependenciaSelect.value = 'Paramo';
                            else if (currentUserEmail.includes('nicolas') || currentUserEmail.includes('valle')) dependenciaSelect.value = 'Valles';
                            else dependenciaSelect.value = 'Servicio_Cliente'; // Al Cliente si no dice la dependencia
                        }
                    } else {
                        dependenciaSelect.disabled = false; // El Admin oarangog puede cambiar a cualquier pestaña/11 dependencias
                    }
                }, 800);
            })
            .catch(err => {
                alert("Error crítico conectando con el DA: " + err);
                btnGoogleLogin.innerHTML = '<i class="fas fa-sign-in-alt"></i> Iniciar Sesión en Control y Seguimiento';
                btnGoogleLogin.disabled = false;
            });
    });

    btnEnterApp.addEventListener('click', () => {
        const dependenciaSelect = document.getElementById('dependencia-login');
        const selectedText = dependenciaSelect.options[dependenciaSelect.selectedIndex].text;

        if (userNameDisplay) userNameDisplay.innerText = currentUserEmail || 'oarangog@gmail.com';
        userRegion.innerText = selectedText;
        loginOverlay.classList.remove('active');

        // ==== APLICAR RESTRICCIONES VISUALES SEGUN ROL DEL USUARIO LOGUEADO ====
        const adminRegionSwitch = document.getElementById('sidebar-admin-region');

        if (!isUserAdmin) {
            // No permitir a gente externa que toque la migración
            const maestroNav = document.getElementById('tab-maestro');
            if (maestroNav) maestroNav.style.display = 'none';

            if (adminRegionSwitch) adminRegionSwitch.style.display = 'none';

            // Bloquear los campos no autorizados al momento del ingreso
            const inpPermiso = document.getElementById('permiso');
            if (inpPermiso) inpPermiso.disabled = true;

            const inpRadicado = document.getElementById('fecha-radicado');
            if (inpRadicado) inpRadicado.readOnly = true;
        } else {
            // Mostrar los tabs administrativos si el CSS los tenía en none
            const maestroNav = document.getElementById('tab-maestro');
            if (maestroNav) maestroNav.style.display = 'flex';

            // Llenar el dropdown admin con todas las dependencias y dejar seleccionada la escogida en el login
            if (adminRegionSwitch) {
                adminRegionSwitch.style.display = 'block';

                // Mapear opciones desde el login dropdown al de sidebar (Para estar seguros de que estén iguales)
                adminRegionSwitch.innerHTML = dependenciaSelect.innerHTML;
                adminRegionSwitch.value = dependenciaSelect.value;

                // Evento para cambiar de dependencia/regional ON THE FLY sin salirse
                adminRegionSwitch.addEventListener('change', (e) => {
                    const selectedVal = e.target.value;
                    const selectedOptionText = e.target.options[e.target.selectedIndex].text;
                    document.getElementById('user-region').innerText = selectedOptionText;

                    // Recargar toda la data de Informes, Dashboard y Filtros
                    loadDashboardData(selectedVal);
                });
            }
        }

        // Cargar datos reales llamando al backend usando la nueva constante ajustada
        loadDashboardData(dependenciaSelect.value);
    });

    // Form logic - Simular cálculo de tiempos
    const fechaVisita = document.getElementById('fecha-visita');
    const tiempoParcial = document.getElementById('tiempo-parcial-1');

    fechaVisita.addEventListener('change', () => {
        // Ejemplo de regla: Diferencia en días desde hoy o radicado.
        if (fechaVisita.value) {
            const radicado = new Date(document.getElementById('fecha-radicado').value);
            const visita = new Date(fechaVisita.value);
            if (!isNaN(radicado) && !isNaN(visita)) {
                const diffTime = Math.abs(visita - radicado);
                const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
                tiempoParcial.value = diffDays;
            } else {
                tiempoParcial.value = "11"; // Defecto aproximado
            }
        }
    });

    let currentRegionalData = [];

    function renderInformesTable(filtroSemaforo) {
        const tableBody = document.getElementById('table-informes-body');
        if (!tableBody) return;

        if (currentRegionalData.length === 0) {
            tableBody.innerHTML = '<tr><td colspan="6" style="text-align:center; padding: 15px;">No hay trámites para mostrar en esta regional.</td></tr>';
            return;
        }

        let filteredData = currentRegionalData;

        if (filtroSemaforo !== 'todos') {
            filteredData = currentRegionalData.filter(t => t.estadoSemaforo && t.estadoSemaforo.toLowerCase() === filtroSemaforo.toLowerCase());
        }

        if (filteredData.length === 0) {
            tableBody.innerHTML = `<tr><td colspan="6" style="text-align:center; padding: 15px;">No se encontraron trámites con estado ${filtroSemaforo}.</td></tr>`;
            return;
        }

        let htmlRows = '';
        filteredData.forEach(t => {
            let colorBadge = 'success';
            let colorText = 'Verde';

            if (t.estadoSemaforo && t.estadoSemaforo.toLowerCase() === 'rojo') { colorBadge = 'danger'; colorText = 'Rojo'; }
            else if (t.estadoSemaforo && t.estadoSemaforo.toLowerCase() === 'amarillo') { colorBadge = 'warning'; colorText = 'Amarillo'; }

            htmlRows += `<tr>
                <td><b>${t.expediente || 'S/N'}</b></td>
                <td>${t.permiso || 'N/A'}</td>
                <td>${t.radicado || 'S/R'}</td>
                <td>${t.tecnicoAbogadoAsignado || 'Sin Asignar'}</td>
                <td>${t.tiempoTotal || 0} Días</td>
                <td><span class="badge ${colorBadge}">${colorText}</span></td>
            </tr>`;
        });

        tableBody.innerHTML = htmlRows;
    }

    // Escuchar el filtro de la tabla de informes
    const filterSemaforo = document.getElementById('filter-semaforo');
    if (filterSemaforo) {
        filterSemaforo.addEventListener('change', (e) => {
            renderInformesTable(e.target.value);
        });
    }

    function loadDashboardData(dependencia) {
        console.log("Cargando datos históricos y de tableros para:", dependencia);

        fetch(`${baseUrlAPI}?dependencia=${dependencia}`)
            .then(response => response.json())
            .then(data => {
                console.log(`Datos recibidos desde SQL Server para ${dependencia}:`, data);

                // Procesamiento para los tableros de control (Dashboard) filtrados estrictamente por origen
                if (Array.isArray(data)) {
                    currentRegionalData = data; // Guardar globalmente para el informe
                    document.getElementById('total-tramites').innerText = data.length;

                    // Contar semaforización
                    const verdes = data.filter(t => t.estadoSemaforo && t.estadoSemaforo.toLowerCase() === 'verde').length;
                    const amarillos = data.filter(t => t.estadoSemaforo && t.estadoSemaforo.toLowerCase() === 'amarillo').length;
                    const rojos = data.filter(t => t.estadoSemaforo && t.estadoSemaforo.toLowerCase() === 'rojo').length;

                    // Actualizar interfaz con métricas reales de la BD
                    document.getElementById('total-verdes').innerText = verdes;
                    document.getElementById('total-amarillos').innerText = amarillos;
                    document.getElementById('total-rojos').innerText = rojos;

                    // Actualizar tabla de resúmen en el Dashboard
                    const tableBody = document.getElementById('table-dashboard-body');
                    if (tableBody) {
                        if (data.length === 0) {
                            tableBody.innerHTML = `<tr><td colspan="4" style="text-align:center;">No hay trámites en la BD para ${dependencia}</td></tr>`;
                        } else {
                            let porcentajeVerde = (verdes / data.length) * 100;
                            let estadoBadge = 'success';
                            let estadoTexto = 'Excelente';

                            if (porcentajeVerde < 40) { estadoBadge = 'danger'; estadoTexto = 'Crítico'; }
                            else if (porcentajeVerde < 75) { estadoBadge = 'warning'; estadoTexto = 'Alerta'; }

                            tableBody.innerHTML = `<tr>
                                         <td><b>${dependencia}</b></td>
                                         <td>${data.length}</td>
                                         <td>${verdes}</td>
                                         <td><span class="badge ${estadoBadge}">${estadoTexto}</span></td>
                                       </tr>`;
                        }
                    }

                    // Renderizar la tabla de informes por defecto sin filtros
                    renderInformesTable('todos');
                }
            })
            .catch(error => console.error("Error conectando con la API del IIS:", error));

        // ========= NUEVO: Cargar los Datos del Plan de Control / Cumplimiento =========
        const chartsSection = document.querySelector('.charts-section .chart-container .progress-bars');
        if (chartsSection) {
            chartsSection.innerHTML = '<p>Cargando gráfica Plan de Control...</p>';
            fetch(`${baseUrlAPI}/plan-control`)
                .then(res => res.json())
                .then(planData => {
                    let htmlPlan = '';
                    planData.forEach(item => {
                        let colorBar = 'success';
                        if (item.porcentaje_cumplimiento_anual < 50) colorBar = 'danger';
                        else if (item.porcentaje_cumplimiento_anual < 80) colorBar = 'warning';

                        htmlPlan += `<div class="progress-item">
                                        <div class="progress-label"><span>${item.permiso}</span> 
                                            <span>${item.porcentaje_cumplimiento_anual}%</span>
                                        </div>
                                        <div class="progress-track">
                                            <div class="progress-fill ${colorBar}" style="width: ${item.porcentaje_cumplimiento_anual}%;"></div>
                                        </div>
                                    </div>`;
                    });
                    if (htmlPlan === '') htmlPlan = '<p>No hay datos de F-CS-02 Plan Control disponibles (Falta Excel o lectura)</p>';
                    chartsSection.innerHTML = htmlPlan;
                }).catch(e => {
                    chartsSection.innerHTML = '<p>Error contactando la API para el Plan de Control.</p>';
                    console.error(e);
                });
        }

        // ========= NUEVO: Cargar los Datos del Top 10 de Ineficiencia ============
        const topRetrasosBody = document.getElementById('table-top-retrasos-body');
        if (topRetrasosBody) {
            topRetrasosBody.innerHTML = '<tr><td colspan="5" style="text-align:center;">Analizando métricas del personal...</td></tr>';
            fetch(`${baseUrlAPI}/top-retrasos?dependencia=${dependencia}`)
                .then(res => res.json())
                .then(topData => {
                    let htmlTop = '';
                    let listaTop = topData.value || topData; // Soporte por si Ok() empaca en data.value en esta versión

                    if (Array.isArray(listaTop)) {
                        listaTop.forEach((item, index) => {
                            htmlTop += `<tr>
                                <td><b>#${index + 1}</b></td>
                                <td>${item.tecnico || 'Sin Asignar'}</td>
                                <td><span style="color:#d32f2f; font-weight:bold; font-size:16px">${item.totalRetrasados}</span> Tramites Vencidos</td>
                                <td><span style="color:#f57c00; font-weight:bold; font-size:16px">${item.totalEnRiesgo}</span> En Alerta</td>
                                <td><b>${item.diasAcumulados} Días</b> totales de retraso</td>
                            </tr>`;
                        });
                    }

                    if (htmlTop === '') htmlTop = '<tr><td colspan="5" style="text-align:center; color:green;"><b>¡Excelente! No hay funcionarios con trámites críticos en esta regional.</b></td></tr>';
                    topRetrasosBody.innerHTML = htmlTop;
                }).catch(e => {
                    topRetrasosBody.innerHTML = '<tr><td colspan="5" style="text-align:center;">Error contactando la API de Indicadores.</td></tr>';
                    console.error(e);
                });
        }
    }

    // ========= NUEVO: Capturar envío del formulario de Trámites =========
    const form = document.getElementById('tramite-form');
    if (form) {
        form.addEventListener('submit', function (e) {
            e.preventDefault();
            // Armar el objeto según el modelo esperado por el backend en C# (Tramite.cs)
            const nuevoTramite = {
                Expediente: document.getElementById('expediente').value,
                Radicado: document.getElementById('radicado').value,
                FechaRadicado: document.getElementById('fecha-radicado').value || new Date().toISOString(),
                Permiso: document.getElementById('permiso').options[document.getElementById('permiso').selectedIndex].text,
                Dependencia: document.getElementById('dependencia-login').value, // Dependencia de quien logueó
                Municipio: document.getElementById('municipio').value,
                ActividadEconomica: "Extraída API",
                TecnicoAbogadoAsignado: document.getElementById('tecnico').value,
                TiempoParcial1: parseInt(document.getElementById('tiempo-parcial-1').value) || 0,
                TiempoParcial2: 0,
                TiempoTotal: parseInt(document.getElementById('tiempo-parcial-1').value) || 0,
                Observaciones: "Ingresado vía Web IIS"
            };

            fetch(baseUrlAPI, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(nuevoTramite)
            })
                .then(response => {
                    if (!response.ok) throw new Error("Error en Servidor IIS");
                    return response.json();
                })
                .then(data => {
                    alert(`¡Trámite guardado exitosamente en SQL Server!\nEl sistema le asignó color: ${data.estadoSemaforo}`);
                    form.reset(); // Limpiar inputs

                    // Recargar el dashboard con info fresca:
                    loadDashboardData(document.getElementById('dependencia-login').value);
                })
                .catch(error => {
                    alert("Uy, no se pudo guardar. Revisa que el servidor 10.1.0.13 esté encendido.");
                    console.error("Fallo al guardar en DB:", error);
                });
        });
    }

    // ========= NUEVO: Autocompletado del Expediente consumiendo el API de Connector =========
    const inputExpediente = document.getElementById('expediente');
    if (inputExpediente) {
        inputExpediente.addEventListener('blur', function () {
            const exp = this.value;
            const EXTERNAL_API_URL = `${baseUrlAPI}/externo`; // Llama internamente a C# para by-passear CORS y ocultar credenciales

            if (exp.trim() !== '') {
                // Indicador visual de carga
                document.getElementById('usuario').value = "Consultando Connector Services...";
                document.getElementById('radicado').value = "Consultando...";

                fetch(`${EXTERNAL_API_URL}/${exp}`)
                    .then(res => res.json())
                    .then(data => {
                        if (data.exito) {
                            // Setea automáticamente los campos en pantalla desde la API
                            if (data.expediente) this.value = data.expediente;
                            document.getElementById('usuario').value = data.usuario || "";
                            document.getElementById('radicado').value = data.radicado || "";
                            document.getElementById('fecha-radicado').value = data.fechaRadicado || "";

                            // Metadatos adicionales de connector
                            if (document.getElementById('conec-descripcion')) {
                                document.getElementById('conec-descripcion').value = data.descripcionOriginal || "Sin descripción";
                            }
                            if (document.getElementById('conec-tareas')) {
                                document.getElementById('conec-tareas').value = data.actuacionesSurtidas || 0;
                            }

                            // Mapear Permiso del dropdown si la palabra clave coincide (Ej: "VERTIMIENTOS")
                            if (data.permiso) {
                                const selectPermiso = document.getElementById('permiso');
                                for (let i = 0; i < selectPermiso.options.length; i++) {
                                    if (selectPermiso.options[i].text.toUpperCase().includes(data.permiso.toUpperCase())) {
                                        selectPermiso.selectedIndex = i;
                                        break;
                                    }
                                }
                            }

                            // Mapear Municipio si viene del index DANE / Municipio
                            if (data.municipio) {
                                const selectMuni = document.getElementById('municipio');
                                let munBuscado = data.municipio.toUpperCase();
                                // Validar caso hipotético si es municipio de Antioquia o está en la lista corta
                                for (let i = 0; i < selectMuni.options.length; i++) {
                                    if (munBuscado.includes(selectMuni.options[i].value.toUpperCase())) {
                                        selectMuni.selectedIndex = i;
                                        break;
                                    }
                                }
                            }
                        } else {
                            document.getElementById('usuario').value = "No se encontró el flujo";
                            document.getElementById('radicado').value = "";
                        }
                    })
                    .catch(err => {
                        console.log("Error conectando con el orquestador de flujos C#.");
                        document.getElementById('usuario').value = "Error en la consulta";
                    });
            }
        });
    }

    // ========= NUEVO: Cargar Filtros de DB para Selectores =========
    function cargarFiltrosGlobales() {
        fetch(`${baseUrlAPI}/filtros-globales`)
            .then(res => res.json())
            .then(data => {
                const munSelect = document.getElementById('municipio');
                const tecSelect = document.getElementById('tecnico');

                if (munSelect && data.municipios) {
                    munSelect.innerHTML = '<option value="">Seleccione o digite municipio...</option>';
                    data.municipios.forEach(m => {
                        const opt = document.createElement('option');
                        opt.value = m;
                        opt.text = m;
                        munSelect.appendChild(opt);
                    });
                }

                if (tecSelect && data.tecnicos) {
                    tecSelect.innerHTML = '<option value="">Seleccione un funcionario...</option>';
                    data.tecnicos.forEach(t => {
                        const opt = document.createElement('option');
                        opt.value = t;
                        opt.text = t;
                        tecSelect.appendChild(opt);
                    });
                }
            })
            .catch(err => console.error("Error cargando municipios y técnicos:", err));
    }

    // Llamar al inicio para poblar combos
    cargarFiltrosGlobales();

    // ========= NUEVO: Botón de migración desde Maestro de Datos =========
    const btnMigrar = document.getElementById('btn-migrar-excels');
    const resultMigrar = document.getElementById('migracion-resultado');
    if (btnMigrar) {
        btnMigrar.addEventListener('click', function () {
            btnMigrar.disabled = true;
            btnMigrar.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Leyendo Excels e Insertando en SQL Server...';
            resultMigrar.innerText = '';

            const MIGRAR_URL = `${baseUrlAPI}/migrar-excels`;

            fetch(MIGRAR_URL, {
                method: 'POST'
            })
                .then(res => res.json())
                .then(data => {
                    if (data.message && data.message.includes('exitosa')) {
                        resultMigrar.style.color = 'var(--success)';
                        resultMigrar.innerText = data.message;
                    } else {
                        resultMigrar.style.color = 'var(--danger)';
                        resultMigrar.innerText = data.message || data.error || 'Error leyendo la carpeta de excels.';
                    }
                })
                .catch(err => {
                    resultMigrar.style.color = 'var(--danger)';
                    resultMigrar.innerText = "Error de red: La API (Puerto 8080) posiblemente no ha sido iniciada o configurada en el IIS aún.";
                })
                .finally(() => {
                    btnMigrar.disabled = false;
                    btnMigrar.innerHTML = '<i class="fas fa-file-excel"></i> ¡Iniciar Migración de Excels a SQL!';
                });
        });
    }

    // ------------------- USUARIOS AUTORIZADOS -------------------
    const formUser = document.getElementById('form-user');
    const tableUsers = document.getElementById('table-users-body');
    const urlUsuarios = 'https://controlyseguimiento.cornare.gov.co/api/usuarios';

    // ======== NUEVO: AUTOCOMPLETADO DE DIRECTORIO ACTIVO =======
    const inputAdSearch = document.getElementById('u-nombres');
    const btnSearchAd = document.getElementById('btn-buscar-ad');
    const adResultsBox = document.getElementById('ad-results');
    const inputEmailAd = document.getElementById('u-email');

    if (btnSearchAd && inputAdSearch) {
        btnSearchAd.addEventListener('click', () => {
            const query = inputAdSearch.value.trim();
            if (query.length < 3) {
                alert("Digita al menos 3 letras del nombre para buscar.");
                return;
            }
            btnSearchAd.innerHTML = '<i class="fas fa-spinner fa-spin"></i>';
            fetch(`${urlUsuarios}/buscar-ad/${encodeURIComponent(query)}`)
                .then(res => res.json())
                .then(data => {
                    btnSearchAd.innerHTML = '<i class="fas fa-search"></i> Buscar';
                    if (!data || data.length === 0) {
                        adResultsBox.innerHTML = '<div style="padding:10px;">No se encontraron usuarios o la conexión a AD (10.1.0.16) falló.</div>';
                    } else {
                        adResultsBox.innerHTML = '';
                        data.forEach(user => {
                            const div = document.createElement('div');
                            div.style.padding = "8px 10px";
                            div.style.cursor = "pointer";
                            div.style.borderBottom = "1px solid #eee";
                            div.innerHTML = `<strong>${user.nombres}</strong><br><small style="color:#666">${user.emailCorporativo}</small>`;
                            div.addEventListener('click', () => {
                                inputAdSearch.value = user.nombres;
                                inputEmailAd.value = user.emailCorporativo;
                                adResultsBox.style.display = 'none';
                            });
                            div.addEventListener('mouseover', () => div.style.backgroundColor = '#f1f1f1');
                            div.addEventListener('mouseout', () => div.style.backgroundColor = '#fff');
                            adResultsBox.appendChild(div);
                        });
                    }
                    adResultsBox.style.display = 'block';
                }).catch(e => {
                    btnSearchAd.innerHTML = '<i class="fas fa-search"></i> Buscar';
                    alert("Error buscando en AD: " + e);
                });
        });

        // Ocultar resultados si hace clic fuera
        document.addEventListener('click', (e) => {
            if (!adResultsBox.contains(e.target) && e.target !== btnSearchAd && e.target !== inputAdSearch) {
                adResultsBox.style.display = 'none';
            }
        });
    }

    function loadUsuarios() {
        if (!tableUsers) return;
        fetch(urlUsuarios)
            .then(res => res.json())
            .then(data => {
                if (data.length === 0) {
                    tableUsers.innerHTML = '<tr><td colspan="5" style="text-align:center;">No hay usuarios autorizados registrados aún.</td></tr>';
                    return;
                }

                let html = '';
                data.forEach(u => {
                    let rolBadge = u.esAdministrador ? '<span class="badge success">Admin General</span>' : '<span class="badge warning">Visualiza ' + u.regionalODependencia + '</span>';
                    html += `<tr>
                        <td><b>${u.emailCorporativo}</b></td>
                        <td>${u.nombres || 'No asignado'}</td>
                        <td>${u.regionalODependencia}</td>
                        <td>${rolBadge}</td>
                        <td>
                           <button class="btn" style="background:var(--danger); padding: 5px 10px; font-size: 13px; margin: 0" onclick="revocarUsuario(${u.id})"><i class="fas fa-trash-alt"></i> Revocar</button>
                        </td>
                    </tr>`;
                });
                tableUsers.innerHTML = html;
            }).catch(e => console.error("Error leyendo usuarios", e));
    }

    if (formUser) {
        formUser.addEventListener('submit', (e) => {
            e.preventDefault();
            const uMail = document.getElementById('u-email').value;
            const uNombres = document.getElementById('u-nombres').value;
            const uReg = document.getElementById('u-regional').value;
            const uAdmin = document.getElementById('u-admin').checked;

            const dto = {
                EmailCorporativo: uMail,
                Nombres: uNombres,
                RegionalODependencia: uReg,
                EsAdministrador: uAdmin,
                EsActivo: true
            };

            fetch(urlUsuarios, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(dto)
            })
                .then(res => res.json())
                .then(resData => {
                    alert("✅ Usuario de red autorizado guardado con éxito.");
                    formUser.reset();
                    loadUsuarios();
                }).catch(e => alert("Error al guardar: " + e));
        });
    }

    // Exportar función global para el onclick del HTML
    window.revocarUsuario = function (id) {
        if (confirm("🚨 ¿Seguro que deseas revocar el acceso a este usuario del Directorio Activo? Ya no podrá ingresar.")) {
            fetch(`${urlUsuarios}/${id}`, { method: 'DELETE' })
                .then(() => { loadUsuarios(); })
                .catch(e => alert("No se pudo eliminar: " + e));
        }
    };

    // Cuando el usuario nav a Usuarios, recargar la tabla.
    const navUsers = document.querySelector('li[data-view="users"]');
    if (navUsers) {
        navUsers.addEventListener('click', () => {
            loadUsuarios();
        });
    }

    // ------------------- EXPORTACIONES EN INFORMES (Excel/PDF) -------------------

    // Funciones nativas de exportación desde la vista
    const btnExportExcel = document.getElementById('export-excel');
    if (btnExportExcel) {
        btnExportExcel.addEventListener('click', () => {
            const tabla = document.getElementById('tabla-exportar');
            let content = '\uFEFF'; // BOM para tildes en Excel y MS Office
            for (let i = 0; i < tabla.rows.length; i++) {
                let r = tabla.rows[i];
                let rowData = [];
                for (let j = 0; j < r.cells.length; j++) {
                    rowData.push('"' + r.cells[j].innerText.replace(/"/g, '""') + '"');
                }
                content += rowData.join(';') + "\r\n";
            }

            const link = document.createElement("a");
            link.href = "data:text/csv;charset=utf-8," + encodeURIComponent(content);
            link.download = "informe_tramites_cornare.csv";
            link.click();
        });
    }

    const btnExportPdf = document.getElementById('export-pdf');
    if (btnExportPdf) {
        btnExportPdf.addEventListener('click', () => {
            // Imprimir / PDF en navegador
            const tablaHtml = document.getElementById('tabla-exportar').outerHTML;
            const titulo = `<h2>CORNARE - Reporte de Control y Seguimiento (${new Date().toLocaleDateString()})</h2>`;
            const css = '<style>body{font-family:Arial,sans-serif; text-align:center;} table{width:100%;border-collapse:collapse;margin:20px 0;font-size:12px;text-align:left;} th,td{border:1px solid #ccc;padding:8px;} th{background:#eee;}</style>';

            const printWindow = window.open('', '', 'height=600,width=800');
            printWindow.document.write('<html><head><title>Imprimir / PDF - CORNARE</title>' + css + '</head><body>');
            printWindow.document.write(titulo + tablaHtml);
            printWindow.document.write('</body></html>');
            printWindow.document.close();
            setTimeout(() => { printWindow.print(); printWindow.close(); }, 500);
        });
    }

});
