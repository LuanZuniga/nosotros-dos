# Nosotros dos

App para organizarse en pareja: citas, calendario, pagos e ingresos, listas, quehaceres por turnos, qué cenar, lista de planes, clima, conteo de noviazgo y matrimonio, y la racha de te amos. Cada quien escoge su animalito y los colores. En español e inglés. Se instala en iPhone y Android desde el navegador.

## Cómo guarda los datos

Este repositorio tiene solo el código. Los datos van en otro repositorio, **privado**, en un archivo `datos.json`. Cada teléfono se conecta con una clave de GitHub (fine-grained token) que solo puede tocar ese repositorio.

**Nunca subas la clave ni los datos aquí.**

## Usarla con tu pareja

1. Haz una copia de este repositorio y activa GitHub Pages (Settings, Pages, rama `main`).
2. Crea un repositorio privado vacío, por ejemplo `nosotros-dos-datos`.
3. Crea un fine-grained token con acceso solo a ese repositorio y permiso **Contents: Read and write**.
4. Abre la app, escribe tu usuario, el nombre del repositorio privado y pega la clave.
5. Toca tu nombre y luego **Conectar otro teléfono**: sale un código QR para el otro teléfono.

El clima viene de [Open-Meteo](https://open-meteo.com). La ciudad se pone desde la app y se guarda con los datos privados.

La ubicación es opcional: cada quien la prende en su teléfono, escoge si manda el lugar exacto o solo la zona (unos 100 metros), y solo se manda con la app abierta. El mapa usa [Leaflet](https://leafletjs.com) y [OpenStreetMap](https://www.openstreetmap.org/copyright). Ojo: como los datos viven en Git, el repositorio privado guarda el historial de cambios, también el de ubicaciones.

## Avisos al teléfono

Copia `avisos.yml` en tu repositorio privado como `.github/workflows/avisos.yml` y córrelo una vez desde Actions. Crea sus propias llaves y manda los avisos. En iPhone solo funcionan con la app agregada a la pantalla de inicio.

Las fotos se guardan en la carpeta `fotos/` del repositorio privado. Si borras una, sigue en el historial de Git.

Licencia MIT. La letra es Figtree (SIL Open Font License, ver `figtree-OFL.txt`).
