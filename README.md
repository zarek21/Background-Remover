# ✂️ Removedor de Fondos de Imágenes

Script automático en Node.js que elimina el fondo de tus imágenes usando Inteligencia Artificial localmente con la librería `@imgly/background-removal-node`.

---

## 📁 Estructura de Carpetas

- 📂 **`input/`**: Coloca aquí las imágenes a las que quieras quitarles el fondo.
- 📂 **`output/`**: Aquí se guardarán automáticamente las imágenes con fondo transparente en formato `.png`.
- 📜 **`index.js`**: Script principal que realiza el procesamiento.

---

## 🚀 Cómo Usar

### Paso 1: Instalar dependencias (solo la primera vez)
Asegúrate de haber instalado los paquetes con:

```bash
npm install
```

---

### Paso 2: Ejecutar el removedor de fondos

#### Opción A: Procesamiento por lotes (Un solo uso)
1. Pon una o varias imágenes dentro de la carpeta **`input/`**.
2. Abre tu terminal en este directorio y ejecuta:

```bash
npm start
```
*O también:*
```bash
npm run process
```

El script buscará todas las imágenes en `input/`, les quitará el fondo y las guardará en `output/` conservando el nombre original.

---

#### Opción B: Modo Automático / Observador (`Watch Mode`)
Si quieres dejar la terminal abierta y que **cada imagen que arrastres o pegues en `input/` se procese al instante**:

```bash
npm run watch
```

En este modo, el script se mantendrá escuchando la carpeta `input/`. Cada vez que agregues un archivo nuevo, lo procesará automáticamente y colocará el resultado en `output/`.

---

## 🖼️ Formatos de Imagen Soportados

- `.png`
- `.jpg` / `.jpeg`
- `.webp`
- `.bmp`
- `.tiff`

---

## 💡 Notas Importantes

- **Primera ejecución**: La primera vez que proceses una imagen, la librería descargará automáticamente los modelos de IA ONNX (~40MB) a tu caché local. Las ejecuciones posteriores serán casi instantáneas (2 ~ 3 segundos por imagen).
- **Formato de salida**: Todas las imágenes procesadas se guardan en formato `.png` para soportar la transparencia de canal Alpha.
