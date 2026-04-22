# 🤖 OpenWonder AI

OpenWonder es un agente de inteligencia artificial avanzado y personalizable, diseñado para ejecutarse localmente e integrarse con tus servicios diarios como **Google Workspace**, **GitHub** y **Telegram**.

![OpenWonder Display](https://raw.githubusercontent.com/AngelSalazar-dev/WonderAI/main/banner.png) *(Opcional: Añade tu banner aquí)*

## ✨ Características Principales

- 🎙️ **Voz Natural:** Respuestas en audio de alta fidelidad mediante la integración con **ElevenLabs**.
- 📩 **Google Workspace Experto:** Consulta tus correos, gestiona tu calendario y organiza tu Drive de forma inteligente.
- 🧠 **Cerebro Llama 3.3:** Potenciado por la velocidad de **Groq** para una latencia mínima.
- 📂 **Sistema de Habilidades (Skills):** Manuales especializados integrados para:
  - Investigación Profunda (Deep Research)
  - Auditoría de Seguridad Cloud
  - Gestión de GitHub PRs
  - Logística y Transporte
- 💾 **Memoria Persistente:** Tus conversaciones se guardan de forma segura en **Firebase Firestore**.

---

## 🛠️ Requisitos Previos

Antes de empezar, asegúrate de tener instalado:
- [Node.js](https://nodejs.org/) (v18 o superior)
- [Gog CLI](https://gogcli.sh/) (incluido en la raíz para Windows)
- Una cuenta en: [Groq](https://console.groq.com/), [ElevenLabs](https://elevenlabs.io/), [Firebase](https://firebase.google.com/) y [Telegram](https://t.me/botfather).

---

## 🚀 Instalación desde Cero

### 1. Clonar el Repositorio
```bash
git clone https://github.com/AngelSalazar-dev/WonderAI.git
cd WonderAI
```

### 2. Instalar Dependencias
```bash
npm install
```

### 3. Configurar Variables de Entorno
Crea un archivo `.env` en la raíz con el siguiente formato:
```env
TELEGRAM_BOT_TOKEN=tu_token_de_telegram
GROQ_API_KEY=tu_api_key_de_groq
ELEVENLABS_API_KEY=tu_api_key_de_elevenlabs
# Configuración de Firebase (descarga tu service-account.json)
FIREBASE_SERVICE_ACCOUNT_PATH=./service-account.json
```

### 4. Configurar Google Workspace (Opcional)
Para que el agente pueda leer tus correos:
1. Crea un proyecto en [Google Cloud Console](https://console.cloud.google.com/).
2. Habilita las APIs de Gmail, Calendar y Drive.
3. Crea credenciales de tipo **Desktop App** y descarga el JSON.
4. Ejecuta:
   ```bash
   .\gog.exe auth credentials tu_archivo.json
   .\gog.exe auth add tu-email@gmail.com --manual
   ```

---

## 🏃 Modo de Uso

Para iniciar el agente en modo desarrollo:
```bash
npm run dev
```

### Comandos de Telegram:
- `/start`: Inicia la conversación.
- `/clear`: Borra la memoria reciente (útil para cambiar de tema o resetear el contexto).
- **Audio:** Envíale mensajes de voz y él te responderá hablando.
- **Consultas:** Pregúntale sobre tus correos o eventos del calendario.

---

## 📂 Estructura del Proyecto

```text
├── src/
│   ├── agent/       # Lógica del cerebro y Prompt System
│   │   └── skills/  # Manuales de experto (Markdown)
│   ├── memory/      # Integración con Firebase Firestore
│   ├── services/    # TTS (ElevenLabs) y Transcripción (Groq/Whisper)
│   ├── tools/       # Herramientas del agente (Shell, Skills)
│   └── index.ts     # Entrada principal y bot de Telegram
├── package.json
└── tsconfig.json
```

---

## 🤝 Contribuir

¿Quieres mejorar OpenWonder? ¡Las PRs son bienvenidas! 
1. Haz un Fork del proyecto.
2. Crea tu rama de características (`git checkout -b feature/AmazingFeature`).
3. Haz commit de tus cambios (`git commit -m 'Add some AmazingFeature'`).
4. Haz Push a la rama (`git push origin feature/AmazingFeature`).
5. Abre un Pull Request.

---

## ⚖️ Licencia

Distribuido bajo la licencia MIT. Consulta `LICENSE` para más información.

Realizado con ❤️ por [Angel Salazar](https://github.com/AngelSalazar-dev)
