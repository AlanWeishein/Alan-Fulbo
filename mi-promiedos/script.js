const apiKey = '871189d442mshc1277d57610713ap1b7dc1jsn7073e76764ab';

// Definimos las opciones de la API afuera para que todas las funciones las usen
const opciones = {
    method: 'GET',
    headers: {
        'x-rapidapi-key': apiKey,
        'x-rapidapi-host': 'api-football-v1.p.rapidapi.com'
    }
};

async function obtenerPartidos() {
    const url = 'https://api-football-v1.p.rapidapi.com/v3/fixtures?live=all';
    
    try {
        const respuesta = await fetch(url, opciones);
        const datos = await respuesta.json();
        
        // MODO PRUEBA: Si no hay partidos, creamos uno falso
        if (!datos.response || datos.response.length === 0) {
            const partidoPrueba = [{
                fixture: { id: 1, status: { elapsed: 75, short: '1H' } },
                league: { id: 128, name: "Liga Profesional", logo: "https://media.api-sports.io/football/leagues/128.png" },
                teams: {
                    home: { name: "Boca Juniors", logo: "boca.png" }, 
                    away: { name: "River Plate", logo: "river.png" }
                },
                goals: { home: 1, away: 3 }
            }];
            mostrarPartidos(partidoPrueba);
            return;
        }

        mostrarPartidos(datos.response);
    } catch (error) {
        console.error("Error al obtener partidos:", error);
        document.getElementById('contenedor-real').innerHTML = "Error de conexión.";
    }
}

function mostrarPartidos(listaDePartidos) {
    const contenedor = document.getElementById('contenedor-real');
    contenedor.innerHTML = ''; 

    const partidosAgrupados = {};
    listaDePartidos.forEach(partido => {
        const nombreLiga = partido.league.name;
        if (!partidosAgrupados[nombreLiga]) { partidosAgrupados[nombreLiga] = []; }
        partidosAgrupados[nombreLiga].push(partido);
    });

    for (const liga in partidosAgrupados) {
        const headerLiga = `
            <div class="header-liga">
                <img src="${partidosAgrupados[liga][0].league.logo}" width="20">
                <span>${liga}</span>
            </div>
        `;
        contenedor.innerHTML += headerLiga;

        partidosAgrupados[liga].forEach(partido => {
            // AQUÍ AGREGAMOS EL ONCLICK PARA VER FORMACIONES
            const tarjeta = `
                <div class="tarjeta-partido" onclick="verFormacion(${partido.fixture.id})" style="cursor:pointer">
                    <div class="info-tiempo">${partido.fixture.status.elapsed}'</div>
                    <div class="equipo local">
                        ${partido.teams.home.name}
                        <img src="${partido.teams.home.logo}" width="20">
                    </div>
                    <div class="resultado">${partido.goals.home} - ${partido.goals.away}</div>
                    <div class="equipo visitante">
                        <img src="${partido.teams.away.logo}" width="20">
                        ${partido.teams.away.name}
                    </div>
                </div>
            `;
            contenedor.innerHTML += tarjeta;
        });
    }
}

async function verFormacion(fixtureId) {
    const modal = document.getElementById('modal-formacion');
    const contenedor = document.getElementById('datos-formacion');
    
    modal.style.display = "block";
    contenedor.innerHTML = "<p style='text-align:center'>Cargando formación...</p>";

    // Si es el partido de prueba (ID 1), mostramos algo inventado
    if (fixtureId === 1) {
        contenedor.innerHTML = "<h3>Formación de Prueba</h3><p>Boca: Rossi, Advíncula, Rojo...<br>River: Armani, Díaz, Enzo P...</p>";
        return;
    }

    try {
        const url = `https://api-football-v1.p.rapidapi.com/v3/fixtures/lineups?fixture=${fixtureId}`;
        const respuesta = await fetch(url, opciones);
        const datos = await respuesta.json();

        if (!datos.response || datos.response.length === 0) {
            contenedor.innerHTML = "Formaciones no disponibles todavía.";
            return;
        }

        const local = datos.response[0];
        const visitante = datos.response[1];

        contenedor.innerHTML = `
            <h3 style="text-align:center; color:#ffcc00">${local.team.name} vs ${visitante.team.name}</h3>
            <div class="lista-jugadores">
                <div class="columna-equipo">
                    <strong>${local.formation || ''}</strong><br><br>
                    ${local.startXI.map(j => `<div class="jugador-item">${j.player.number}. ${j.player.name}</div>`).join('')}
                </div>
                <div class="columna-equipo">
                    <strong>${visitante.formation || ''}</strong><br><br>
                    ${visitante.startXI.map(j => `<div class="jugador-item">${j.player.number}. ${j.player.name}</div>`).join('')}
                </div>
            </div>
        `;
    } catch (error) {
        contenedor.innerHTML = "Error al cargar la formación.";
    }
}

function cerrarModal() {
    document.getElementById('modal-formacion').style.display = "none";
}

// Arrancar la app
obtenerPartidos();