# 🔍 Visor GLB - Efecto Vidrio

Un visor interactivo de modelos 3D GLB optimizado para visualizar y evaluar efectos de vidrio creados en Blender.

![Three.js](https://img.shields.io/badge/Three.js-000000?style=for-the-badge&logo=three.js&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![pnpm](https://img.shields.io/badge/pnpm-F69220?style=for-the-badge&logo=pnpm&logoColor=white)

## ✨ Características

- **🎯 Navegación Precisa**: Lista todos los objetos del modelo GLB y permite navegación con doble clic
- **🔍 Controles Interactivos**: Ajusta propiedades de materiales en tiempo real
- **💎 Optimizado para Vidrio**: Configuración especial para efectos de transparencia y reflejos
- **🎨 Interfaz Moderna**: Diseño elegante con controles intuitivos
- **📱 Responsive**: Funciona en diferentes tamaños de pantalla
- **🔄 Rotación Automática**: Opción para rotar automáticamente el modelo

## 🚀 Instalación

```bash
# Clonar el repositorio
git clone https://github.com/Nicky-nn/Visor-GLB.git
cd Visor-GLB

# Instalar dependencias
pnpm install

# Iniciar servidor de desarrollo
pnpm dev
```

## 🎮 Controles

### Navegación con Mouse
- **Clic izquierdo + arrastrar**: Rotar modelo
- **Rueda del mouse**: Zoom in/out
- **Clic derecho + arrastrar**: Mover cámara (paneo)

### Lista de Objetos
- **Doble clic** en cualquier objeto de la lista para acercarse automáticamente
- Navegación suave con animación de 1 segundo

### Controles de Material
- **Intensidad Ambiente**: Ajusta reflejos del entorno
- **Rugosidad**: Controla el acabado del vidrio (0 = espejo, 1 = rugoso)
- **Metalness**: Ajusta propiedades metálicas
- **Opacidad**: Control de transparencia
- **Toggle Wireframe**: Ver estructura del modelo
- **Auto Rotación**: Rotación automática continua

## 🔧 Uso

1. Coloca tu archivo GLB en la carpeta raíz del proyecto con el nombre `logon.glb`
2. Ejecuta `pnpm dev`
3. Abre `http://localhost:5173` en tu navegador
4. Usa los controles para evaluar tu efecto de vidrio

## 🎨 Características Específicas para Vidrio

El visor está optimizado para materiales de vidrio con:

- **Environment Mapping** para reflejos realistas
- **Iluminación multicapa** que resalta transparencias
- **Configuración automática** de materiales transparentes
- **Controles específicos** para índice de refracción y transmisión

## 🛠️ Tecnologías

- **Three.js**: Renderizado 3D
- **TypeScript**: Tipado estático
- **Vite**: Build tool y dev server
- **pnpm**: Gestor de paquetes
- **three-stdlib**: Controles y loaders adicionales

## 📦 Estructura del Proyecto

```
├── src/
│   ├── main.ts          # Lógica principal del visor
│   └── style.css        # Estilos de la interfaz
├── index.html           # Página principal
├── logon.glb           # Tu modelo 3D (colocar aquí)
├── package.json        # Dependencias del proyecto
└── README.md           # Este archivo
```

## 🤝 Contribuciones

Las contribuciones son bienvenidas. Por favor:

1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

## 📄 Licencia

Este proyecto está bajo la Licencia MIT - ver el archivo [LICENSE](LICENSE) para detalles.

## 🙏 Agradecimientos

- **Three.js** por la increíble biblioteca de 3D
- **Vite** por el excelente tooling de desarrollo
- **Blender** por ser la herramienta perfecta para crear efectos de vidrio

---

Desarrollado con ❤️ para visualizar efectos de vidrio en 3D