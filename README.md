# Nosotros dos

App para organizarse en pareja: citas, calendario, pagos, listas, recados, ideas para salir, clima y la racha de te amos. En español e inglés. Se instala en iPhone y Android desde el navegador.

## Cómo guarda los datos

Este repositorio tiene solo el código. Los datos van en otro repositorio, **privado**, en un archivo `datos.json`. Cada teléfono se conecta con una clave de GitHub (fine-grained token) que solo puede tocar ese repositorio.

**Nunca subas la clave ni los datos aquí.**

## Usarla con tu pareja

1. Haz una copia de este repositorio y activa GitHub Pages (Settings, Pages, rama `main`).
2. Crea un repositorio privado vacío, por ejemplo `nosotros-dos-datos`.
3. Crea un fine-grained token con acceso solo a ese repositorio y permiso **Contents: Read and write**.
4. Abre la app, escribe tu usuario, el nombre del repositorio privado y pega la clave.
5. Repite el paso 4 en el otro teléfono.

El clima viene de [Open-Meteo](https://open-meteo.com). La ciudad se pone desde la app y se guarda con los datos privados.

Licencia MIT.
