import './style.css'
import * as THREE from 'three'
import { GLTFLoader } from 'three-stdlib'
import { OrbitControls } from 'three-stdlib'

class GLBViewer {
  private scene: THREE.Scene
  private camera: THREE.PerspectiveCamera
  private renderer: THREE.WebGLRenderer
  private controls: OrbitControls
  private canvas: HTMLCanvasElement
  private infoElement: HTMLElement
  private model: THREE.Group
  private materials: THREE.MeshStandardMaterial[] = []
  private objects: THREE.Object3D[] = []
  private selectedObject: THREE.Object3D | null = null

  constructor() {
    this.canvas = document.getElementById('canvas') as HTMLCanvasElement
    this.infoElement = document.getElementById('info') as HTMLElement
    
    this.initThree()
    this.setupLights()
    this.loadModel()
    this.animate()
    this.handleResize()
  }

  private initThree(): void {
    // Escena
    this.scene = new THREE.Scene()
    this.scene.background = new THREE.Color(0x1a1a2e)
    
    // Cámara
    this.camera = new THREE.PerspectiveCamera(
      75,
      window.innerWidth / window.innerHeight,
      0.1,
      1000
    )
    this.camera.position.set(5, 5, 5)
    
    // Renderer
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      alpha: true
    })
    this.renderer.setSize(window.innerWidth, window.innerHeight)
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    this.renderer.shadowMap.enabled = true
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap
    this.renderer.outputColorSpace = THREE.SRGBColorSpace
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping
    this.renderer.toneMappingExposure = 1
    
    // Controles mejorados para zoom y rotación
    this.controls = new OrbitControls(this.camera, this.canvas)
    
    // Habilitar todas las funciones de control
    this.controls.enableDamping = true
    this.controls.dampingFactor = 0.05
    
    // Configuración de zoom
    this.controls.enableZoom = true
    this.controls.zoomSpeed = 1.2
    this.controls.minDistance = 0.5
    this.controls.maxDistance = 50
    
    // Configuración de rotación
    this.controls.enableRotate = true
    this.controls.rotateSpeed = 1.0
    this.controls.autoRotate = false
    
    // Configuración de paneo
    this.controls.enablePan = true
    this.controls.panSpeed = 0.8
    this.controls.screenSpacePanning = false
    
    // Limitar la rotación vertical
    this.controls.maxPolarAngle = Math.PI
  }

  private setupLights(): void {
    // Luz ambiental más suave para efectos de vidrio
    const ambientLight = new THREE.AmbientLight(0x404040, 0.4)
    this.scene.add(ambientLight)
    
    // Luz direccional principal
    const directionalLight = new THREE.DirectionalLight(0xffffff, 1.2)
    directionalLight.position.set(10, 10, 5)
    directionalLight.castShadow = true
    directionalLight.shadow.mapSize.width = 2048
    directionalLight.shadow.mapSize.height = 2048
    directionalLight.shadow.camera.near = 0.5
    directionalLight.shadow.camera.far = 500
    this.scene.add(directionalLight)
    
    // Luz de relleno para resaltar transparencias
    const fillLight = new THREE.DirectionalLight(0x9090ff, 0.4)
    fillLight.position.set(-5, 0, -5)
    this.scene.add(fillLight)
    
    // Luz adicional para efectos de vidrio
    const backLight = new THREE.DirectionalLight(0xffffaa, 0.3)
    backLight.position.set(0, 5, -10)
    this.scene.add(backLight)
    
    // Environment map para reflejos de vidrio
    this.scene.environment = this.createEnvironmentTexture()
  }

  private createEnvironmentTexture(): THREE.DataTexture {
    // Crear un environment básico para reflejos
    const size = 256
    const data = new Uint8Array(size * size * 3)
    
    for (let i = 0; i < data.length; i += 3) {
      // Gradiente simple del cielo
      const y = Math.floor(i / 3) / size
      data[i] = 135 + y * 50      // R
      data[i + 1] = 206 + y * 49  // G  
      data[i + 2] = 235 + y * 20  // B
    }
    
    const texture = new THREE.DataTexture(data, size, size, THREE.RGBFormat)
    texture.needsUpdate = true
    return texture
  }

  private async loadModel(): Promise<void> {
    const loader = new GLTFLoader()
    
    try {
      this.updateInfo('Cargando modelo GLB...', 'loading')
      
      const gltf = await loader.loadAsync('/logon.glb')
      const model = gltf.scene
      
      // Configurar sombras, materiales y recopilar objetos
      model.traverse((child) => {
        if (child instanceof THREE.Mesh) {
          child.castShadow = true
          child.receiveShadow = true
          
          // Agregar a la lista de objetos
          this.objects.push(child)
          
          // Mejorar materiales, especialmente para efectos de vidrio
          if (child.material instanceof THREE.MeshStandardMaterial) {
            this.materials.push(child.material)
            
            // Configurar para efectos de vidrio
            child.material.envMapIntensity = 1.2
            
            // Si es transparente (probable efecto de vidrio)
            if (child.material.transparent || child.material.opacity < 1) {
              child.material.envMapIntensity = 2.0
              child.material.roughness = 0.1  // Más suave para vidrio
              child.material.metalness = 0.1   // Menos metálico
              
              // Habilitar transmisión si está disponible
              if ('transmission' in child.material) {
                (child.material as any).transmission = 0.9
              }
            }
          }
        }
      })
      
      // Centrar y escalar el modelo
      const box = new THREE.Box3().setFromObject(model)
      const center = box.getCenter(new THREE.Vector3())
      const size = box.getSize(new THREE.Vector3())
      
      // Centrar el modelo
      model.position.sub(center)
      
      // Escalar para que quepa bien en la vista
      const maxDim = Math.max(size.x, size.y, size.z)
      const scale = 5 / maxDim
      model.scale.multiplyScalar(scale)
      
      this.model = model
      this.scene.add(model)
      
      // Ajustar la cámara
      this.camera.position.set(
        size.x * scale * 1.5,
        size.y * scale * 1.2,
        size.z * scale * 1.5
      )
      this.controls.target.set(0, 0, 0)
      this.controls.update()
      
      // Reproducir animaciones si las hay
      if (gltf.animations && gltf.animations.length > 0) {
        const mixer = new THREE.AnimationMixer(model)
        gltf.animations.forEach((clip) => {
          mixer.clipAction(clip).play()
        })
        
        // Actualizar animaciones en el loop
        const clock = new THREE.Clock()
        const originalAnimate = this.animate.bind(this)
        this.animate = () => {
          mixer.update(clock.getDelta())
          originalAnimate()
        }
      }
      
      this.setupMaterialControls()
      this.setupObjectList()
      this.updateInfo(`Modelo cargado exitosamente. ${this.materials.length} materiales, ${this.objects.length} objetos detectados.`, 'loaded')
      
    } catch (error) {
      console.error('Error cargando el modelo:', error)
      this.updateInfo(`Error: No se pudo cargar logon.glb`, 'error')
    }
  }

  private updateInfo(message: string, type: 'loading' | 'loaded' | 'error'): void {
    this.infoElement.innerHTML = `<p class="${type}">${message}</p>`
  }

  private animate(): void {
    requestAnimationFrame(() => this.animate())
    
    this.controls.update()
    this.renderer.render(this.scene, this.camera)
  }

  private setupObjectList(): void {
    const objectList = document.getElementById('object-list')
    const objectsContainer = document.getElementById('objects-container')
    
    if (objectList && objectsContainer) {
      objectList.style.display = 'block'
      objectsContainer.innerHTML = ''
      
      this.objects.forEach((obj, index) => {
        const objectItem = document.createElement('div')
        objectItem.className = 'object-item'
        
        const name = obj.name || `Objeto ${index + 1}`
        const geometry = (obj as THREE.Mesh).geometry
        const vertexCount = geometry ? geometry.attributes.position.count : 0
        
        objectItem.innerHTML = `
          <div class="object-name">${name}</div>
          <div class="object-info">${vertexCount} vértices</div>
        `
        
        // Doble clic para enfocar el objeto
        objectItem.addEventListener('dblclick', () => {
          this.focusOnObject(obj)
          
          // Resaltar el objeto seleccionado
          document.querySelectorAll('.object-item').forEach(item => {
            item.classList.remove('selected')
          })
          objectItem.classList.add('selected')
        })
        
        objectsContainer.appendChild(objectItem)
      })
    }
  }

  private focusOnObject(object: THREE.Object3D): void {
    this.selectedObject = object
    
    // Calcular la bounding box del objeto
    const box = new THREE.Box3().setFromObject(object)
    const center = box.getCenter(new THREE.Vector3())
    const size = box.getSize(new THREE.Vector3())
    
    // Calcular la distancia óptima para ver el objeto
    const maxDim = Math.max(size.x, size.y, size.z)
    const distance = maxDim * 2.5 // Distancia muy cerca del objeto
    
    // Posicionar la cámara cerca del objeto
    const direction = new THREE.Vector3()
    this.camera.getWorldDirection(direction)
    
    const targetPosition = center.clone().sub(direction.multiplyScalar(distance))
    
    // Animar la cámara hacia la nueva posición
    this.animateCamera(targetPosition, center)
  }

  private animateCamera(targetPosition: THREE.Vector3, targetLookAt: THREE.Vector3): void {
    const startPosition = this.camera.position.clone()
    const startTarget = this.controls.target.clone()
    
    let progress = 0
    const duration = 1000 // 1 segundo
    const startTime = Date.now()
    
    const animate = () => {
      const elapsed = Date.now() - startTime
      progress = Math.min(elapsed / duration, 1)
      
      // Interpolación suave (easing)
      const easeProgress = 1 - Math.pow(1 - progress, 3)
      
      // Interpolar posición de la cámara
      this.camera.position.lerpVectors(startPosition, targetPosition, easeProgress)
      
      // Interpolar target de los controles
      this.controls.target.lerpVectors(startTarget, targetLookAt, easeProgress)
      this.controls.update()
      
      if (progress < 1) {
        requestAnimationFrame(animate)
      }
    }
    
    animate()
  }

  private setupMaterialControls(): void {
    const controlsPanel = document.getElementById('material-controls')
    if (controlsPanel) {
      controlsPanel.style.display = 'block'
      
      // Control de intensidad de environment
      const envIntensitySlider = document.getElementById('envIntensity') as HTMLInputElement
      envIntensitySlider.addEventListener('input', () => {
        this.materials.forEach(material => {
          material.envMapIntensity = parseFloat(envIntensitySlider.value)
        })
      })
      
      // Control de rugosidad
      const roughnessSlider = document.getElementById('roughness') as HTMLInputElement
      roughnessSlider.addEventListener('input', () => {
        this.materials.forEach(material => {
          material.roughness = parseFloat(roughnessSlider.value)
        })
      })
      
      // Control de metalness
      const metalnessSlider = document.getElementById('metalness') as HTMLInputElement
      metalnessSlider.addEventListener('input', () => {
        this.materials.forEach(material => {
          material.metalness = parseFloat(metalnessSlider.value)
        })
      })
      
      // Control de opacidad
      const opacitySlider = document.getElementById('opacity') as HTMLInputElement
      opacitySlider.addEventListener('input', () => {
        this.materials.forEach(material => {
          material.opacity = parseFloat(opacitySlider.value)
          material.transparent = material.opacity < 1
        })
      })
      
      // Toggle wireframe
      const wireframeBtn = document.getElementById('toggleWireframe') as HTMLButtonElement
      wireframeBtn.addEventListener('click', () => {
        this.materials.forEach(material => {
          material.wireframe = !material.wireframe
        })
      })
      
      // Toggle auto rotate
      const autoRotateBtn = document.getElementById('toggleAutoRotate') as HTMLButtonElement
      autoRotateBtn.addEventListener('click', () => {
        this.controls.autoRotate = !this.controls.autoRotate
        autoRotateBtn.textContent = this.controls.autoRotate ? 'Parar Rotación' : 'Auto Rotación'
        autoRotateBtn.style.background = this.controls.autoRotate 
          ? 'rgba(129, 199, 132, 0.3)' 
          : 'rgba(100, 181, 246, 0.2)'
      })
    }
  }

  private handleResize(): void {
    window.addEventListener('resize', () => {
      this.camera.aspect = window.innerWidth / window.innerHeight
      this.camera.updateProjectionMatrix()
      this.renderer.setSize(window.innerWidth, window.innerHeight)
    })
  }
}

// Inicializar el visor cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', () => {
  new GLBViewer()
})
