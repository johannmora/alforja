<p align="center"><img src="app/icons/icon-192.png" width="96" alt="Logo de Alforja, un chincol parado sobre dos tenedores"></p>

<p align="center"><a href="README.md">English</a> | <b>Español</b></p>

# Alforja

Diario de comidas y planificador de menú para una o dos personas. Funciona en Android y iPhone con el mismo código, en español o inglés, y no pide crear una cuenta.

https://github.com/user-attachments/assets/07cfcc0e-72fb-4e5c-83ae-0b11cad66850

El video dura 84 segundos. También puedes [verlo en YouTube](https://youtu.be/ggj_v1iHKcQ).

<p align="center">
  <img src="docs/img/today.png" width="24%" alt="Hoy, con las calorías que quedan, los macros y las comidas del día">
  <img src="docs/img/week.png" width="24%" alt="Plan, con el menú para dos personas y las calorías y proteína de cada una">
  <img src="docs/img/dish.png" width="24%" alt="Un plato dividido en dos porciones, con las cantidades en crudo para cocinar">
  <img src="docs/img/shopping.png" width="24%" alt="Lista de compras armada desde el menú">
</p>

Las capturas usan datos de ejemplo.

## Qué puedes hacer

- Planificar una semana, repetirla en hasta cuatro más y registrar cada comida contra tu meta de calorías
- Dividir un plato en dos porciones, cada una según la meta de calorías y proteína de esa persona
- Escanear un código de barras, buscar en Open Food Facts o guardar tus propios alimentos y recetas
- Llevar lo que tienes en casa y obtener la lista de compras del menú
- Cargar una boleta de supermercado desde un PDF o una foto
- Registrar sushi, hamburguesas, pollo frito y pizza de delivery eligiendo lo que comiste
- Registrar completos, churrascos, empanadas, chorrillanas y otra comida chilena por tamaño e ingredientes
- Pedir preparaciones con lo que hay en casa, propuestas por una inteligencia artificial, si quieres usarla
- Conectar dos teléfonos que comparten el menú, las recetas, lo que hay en casa y las compras
- Usar la app en español o inglés, cada persona en su teléfono
- Registrar peso, ejercicio, agua y fotos de avance, con gráficos por día o por semana

## Configura tu propia copia

Este proyecto no ofrece un servidor compartido ni una dirección pública para instalar la app. Cada casa crea su copia gratis en su propia cuenta de Cloudflare. No necesitas programar.

1. **Una persona crea la copia.** Necesita un computador y unos 20 minutos. [Conecta Alforja a tu Cloudflare](docs/conectar-cloudflare.md)
2. **Cada persona la instala en su teléfono**, desde la dirección de esa copia. La segunda persona no necesita cuenta ni computador. [Pasos para iPhone](docs/instalar.md#iphone) y [pasos para Android](docs/instalar.md#android)
3. **Conecten los dos teléfonos** con una invitación. [Cómo invitar y aceptar](docs/instalar.md#conecta-los-dos-teléfonos)
4. **Limita quién usa tu copia.** Tu dirección es pública, y este ajuste evita que otras personas gasten tu cupo. [Cómo limitarla](docs/conectar-cloudflare.md#9-limita-quién-usa-tu-copia)

Después, el [tutorial con capturas](docs/tutorial.md) muestra cómo usar la app. Si la vas a usar sin otra persona, omite el paso 3.

## La IA es opcional

Alforja respeta tu derecho a una experiencia 100 % sin IA. Dos funciones usan inteligencia artificial, las preparaciones con lo que hay en casa y la foto de la boleta. Funcionan solo cuando las pides, y un interruptor en **Perfil** apaga las dos.

Con la IA apagada, Alforja no envía nada a una inteligencia artificial y oculta ambas funciones. La boleta se carga desde un PDF, y planificar, registrar, escanear, armar las compras y conectar teléfonos funciona igual.

## Lee una boleta de supermercado

<p align="center">
  <img src="docs/img/receipt-photo.png" width="24%" alt="Foto borrosa e inclinada de una boleta inventada">
  <img src="docs/img/receipt-reading.png" width="24%" alt="Alforja leyendo la boleta">
  <img src="docs/img/receipt-result.png" width="24%" alt="Siete productos encontrados, con el tamaño del envase y la cantidad">
  <img src="docs/img/home.png" width="24%" alt="Los productos guardados en Casa">
</p>

Saca una foto o elige un PDF. Alforja reconoce los alimentos, busca el producto de cada línea y calcula el tamaño del envase y la cantidad. El detergente y otros artículos que no son comida quedan fuera. Tú revisas la lista antes de guardarla en Casa. El teléfono lee los PDF, y las fotos necesitan [tu propia copia](#configura-tu-propia-copia) del servicio.

El menú descuenta los ingredientes de Casa, y la lista de compras muestra solo lo que falta.

## Más funciones

<p align="center">
  <img src="docs/img/ideas.png" width="24%" alt="Ideas para la cena según las calorías y la proteína que quedan">
  <img src="docs/img/scanner.png" width="24%" alt="El escáner agregando una bolsa de arroz">
  <img src="docs/img/month.png" width="24%" alt="Cuatro semanas a la vista, con un punto por cada comida planificada">
  <img src="docs/img/exercise.png" width="24%" alt="Calorías quemadas en los últimos siete días">
</p>

- **¿Qué como?** sugiere comidas para las calorías y la proteína que te quedan, y parte por lo que comes seguido. Sirve para hoy o para cualquier día del plan
- **Crear con lo que hay en Casa** propone hasta tres preparaciones con sus pasos. Considera las calorías y los macros que te quedan para esa comida. Alforja calcula las calorías, ajusta las cantidades y descarta las que usan algo que no tienes. Usa IA, que es [opcional](#la-ia-es-opcional), y necesita [tu propia copia](#configura-tu-propia-copia) del servicio
- **Pedimos delivery** registra el sushi roll por roll, las hamburguesas y el pollo frito de cinco cadenas que operan en Chile, y la pizza por trozos. Funciona sin IA ni internet, y un pedido anterior se agrega otra vez con un toque
- **Fuente de soda** reúne completos, ases, sándwiches de churrasco, lomito, mechada y ave, empanadas con 16 rellenos, chorrillana y salchipapas para compartir, y bebidas. Eliges el tamaño o escribes los cm, y cambias cualquier ingrediente
- **Comí otra cosa** cambia el plato planificado por lo que comiste
- **Escáner** agrega un producto tras otro sin cerrar la cámara
- **Plan** muestra el menú por día, por comida o por mes
- **Gráficos** comparan el total de cada día con tu meta y muestran las calorías que quemaste

[Tutorial con capturas](docs/tutorial.md)

## Privacidad

Tus comidas, tu peso y tus fotos quedan en el teléfono. Alforja no tiene publicidad ni seguimiento.

| Función | Qué sale del teléfono |
|---|---|
| Búsqueda de productos y código de barras | El nombre o el código va a Open Food Facts |
| Boleta en PDF | Nada |
| Boleta en foto | La foto va a Cloudflare Workers AI. Tu copia del servicio no la guarda. La app pide permiso la primera vez y deja ahí una copia cifrada de tu menú, recetas, Casa, Compras y totales de cada día, que puedes borrar |
| Crear con lo que hay en Casa | Los alimentos de Casa, sus cantidades, qué comida es y las calorías y los macros que quedan para ella van a Cloudflare Workers AI. Tu copia del servicio no los guarda. La app pide permiso la primera vez y deja la misma copia cifrada que la foto |
| Teléfonos conectados | El menú, las recetas, Casa, Compras y las calorías y proteína de cada día, cifrados en el teléfono. Quien tenga la invitación puede leerlos. El servicio ve cuántos registros hay, su tamaño y cuándo se sincronizan |

## Carpetas

| Carpeta | Contenido |
|---|---|
| `app/` | La app completa en JavaScript puro, sin dependencias ni compilación |
| `web/` | El servicio de sincronización, boletas y preparaciones, las cabeceras de seguridad y el script que arma el sitio para Cloudflare Pages |
| `docs/` | El tutorial, las guías de Cloudflare y de instalación, y las capturas |
| `android/` | Un WebView en Java y el script que arma el APK sin Gradle |

## Ejecútala en tu computador

Necesitas Node.js 22 o superior y Python 3.

```sh
node web/servidor_sync.mjs
```

Abre `http://127.0.0.1:8780/index.html?dev`, o `http://127.0.0.1:8780/dos` para ver dos teléfonos lado a lado.

| Comando | Qué hace |
|---|---|
| `node app/test.mjs` | Prueba los cálculos |
| `node app/test_en.mjs` | Prueba la app en inglés |
| `node web/test_sync.mjs` | Prueba la sincronización |
| `node web/test_pantallas.mjs` | Abre la app en Chrome o Edge y prueba las pantallas |
| `node web/test_casos.mjs` | Revisa que las pantallas y dos teléfonos digan lo mismo, también con acciones al azar |
| `node web/capturas.mjs` | Genera las capturas otra vez |

Para armar el APK, instala un JDK, las build-tools 35 y la platform 35 de Android. Después ejecuta este comando con la dirección de tu propia copia, que obtienes al [configurarla](#configura-tu-propia-copia).

```sh
python android/armar_apk.py https://tu-proyecto.pages.dev
```

Sin esa dirección, el APK no conecta teléfonos, no lee fotos de boletas ni propone preparaciones. La primera ejecución crea una llave de firma en `~/.android/alforja`. Respáldala, porque Android rechaza las actualizaciones firmadas con otra llave.

## Límites conocidos

- Voluntarios mantienen Open Food Facts, así que revisa la etiqueta si un número parece equivocado.
- El lector de boletas está pensado para supermercados chilenos.
- Las kcal de Fuente de soda son una estimación por tamaño e ingredientes, con el rango en que pueden variar.
- Las kcal del delivery son valores de referencia, tomados de tablas de las cadenas, de USDA y de un cálculo por ingredientes. Algunas tablas son de Estados Unidos, así que la porción en Chile puede variar. Alforja no tiene relación con las cadenas.
- La inteligencia artificial puede equivocarse, así que revisa los pasos y las cantidades antes de cocinar.

## Apoya a Alforja

Alforja es gratis. Si te sirve, puedes [apoyarla en GitHub Sponsors](https://github.com/sponsors/johannmora). La app es la misma con o sin aporte.

## Licencia

[MIT](LICENSE). Los datos de productos vienen de [Open Food Facts](https://world.openfoodfacts.org) bajo la Open Database License.
