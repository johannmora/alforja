# Conecta Alforja a tu Cloudflare

Con esta guía tendrás tu propia copia de Alforja en internet, con teléfonos conectados, lectura de boletas por foto y preparaciones con lo que hay en Casa. Usas el plan gratis de Cloudflare. No necesitas programar ni registrar una tarjeta.

Reserva unos 20 minutos y un computador. El panel de Cloudflare está en inglés, así que los nombres de los botones aparecen aquí tal como se ven. Cloudflare los cambia cada cierto tiempo.

## 1. Descarga la app

Descarga `Alforja-web-1.4.1.zip` desde la página Releases de este repositorio. No lo descomprimas.

Si prefieres armarlo tú, ejecuta `python web/armar_web.py` y el archivo queda en la carpeta del proyecto.

## 2. Crea tu cuenta

Entra a [dash.cloudflare.com/sign-up](https://dash.cloudflare.com/sign-up), crea la cuenta y confirma tu correo. Activa la verificación en dos pasos en tu perfil.

## 3. Sube la app

1. Abre **Workers & Pages** y elige **Create application**, **Upload your static files**.
2. No subas el zip en esa pantalla, porque es la de Workers. Baja hasta "Need to use the legacy Pages workflow?" y elige **Continue to Pages**.
3. En **Drag and drop your files**, elige **Get started**.
4. Escribe un nombre para el proyecto y elige **Create project**. El nombre será parte de tu dirección, por ejemplo `https://mi-proyecto.pages.dev`. Usa uno que no revele el tuyo.
5. Arrastra el zip, espera el mensaje "All files were successfully uploaded" y elige **Deploy site**.

Si **Create project** muestra "An unknown error occurred", elígelo otra vez.

Abre la dirección que te entrega Cloudflare. Alforja ya funciona, pero todavía no conecta teléfonos, no lee fotos ni propone preparaciones.

## 4. Crea la base de datos

1. En el menú, abre **Storage & databases**, **D1 SQLite Database** y elige **Create Database**.
2. Ponle el nombre `alforja` y elige **Create**.

Déjala vacía. Alforja crea sus tablas la primera vez que conectas un teléfono.

## 5. Une la base y la inteligencia artificial

Vuelve a **Workers & Pages**, abre tu proyecto y entra a **Settings**, **Bindings**. Comprueba que estás en el ambiente **Production**. Agrega estos dos con **Add** y guarda cada uno con **Save**:

| Tipo | Variable name | Qué elegir |
|---|---|---|
| D1 database | `DB` | La base `alforja` |
| Workers AI | `AI` | Nada más |

Escribe `DB` y `AI` en mayúsculas. Si no quieres enviar fotos de boletas ni la lista de Casa a Cloudflare, omite `AI`. Las boletas en PDF se leen en el teléfono y funcionan igual.

## 6. Sube el zip otra vez

Cloudflare aplica los cambios del paso 5 en la siguiente publicación. En tu proyecto elige **Create deployment**, selecciona **Production**, sube el mismo zip y elige **Save and deploy**.

## 7. Instala y conecta los teléfonos

1. Abre tu dirección en cada teléfono, en Safari si es iPhone o en Chrome si es Android. Sigue los pasos para instalarla.
2. En el primer teléfono entra a **Plan**, **Agregar persona**, **Invitar** y envía la invitación.
3. En el segundo entra a **Plan**, **Agregar persona**, **Tengo una invitación** y pega el mensaje.

Los dos teléfonos deben usar la misma dirección. Quien tenga la invitación puede ver el menú, así que envíala solo a esa persona.

Para probar las fotos, entra a **Casa**, toca **Leer boleta** y saca o elige la foto de una boleta. La primera vez, la app pide permiso para enviar la foto. El [tutorial](tutorial.md) muestra el resto de la app.

## 8. Cierra tu copia a otras personas

Quien conozca tu dirección puede abrir la app y usar tu cupo. No puede ver tus comidas. Cuando tus teléfonos estén conectados, entra a **Settings**, **Variables and secrets**, agrega `MAX_CASAS` con el valor `1` y sube el zip otra vez. Tu servicio dejará de aceptar conexiones nuevas.

| Variable | Qué limita | Sin configurar |
|---|---|---|
| `MAX_CASAS` | Grupos de teléfonos conectados | 50 |
| `MAX_FOTOS` | Fotos de boletas por día, entre todas las personas que usen tu dirección | 40 |
| `MAX_IDEAS` | Veces por día que se piden preparaciones con lo que hay en Casa, entre todas las personas que usen tu dirección | 40 |

Leer una foto o pedir preparaciones crea una conexión en tu servicio, así que `MAX_CASAS` también limita quién las usa. Si aun así se gasta tu cupo, baja `MAX_FOTOS` y `MAX_IDEAS` (el mínimo es 1) o quita `AI`.

## App de Android

En Android puedes instalar la app desde Chrome con el paso 7. Si prefieres un APK, ármalo con la dirección de tu copia:

```sh
python android/armar_apk.py https://mi-proyecto.pages.dev
```

Necesitas las herramientas que indica el [README](../README.es.md#ejecútala-en-tu-computador). La primera vez se crea una llave de firma en `~/.android/alforja`. Respáldala, porque sin ella no podrás actualizar la app.

## Cuando salga una versión nueva

Descarga el zip nuevo y súbelo con **Create deployment**, igual que en el paso 6. Los datos de los teléfonos y la base se conservan mientras uses el mismo proyecto. Si armaste el APK, ármalo de nuevo con la misma llave.

## Si algo falla

| Qué ves | Qué revisar |
|---|---|
| La app abre, pero no conecta teléfonos | La base debe llamarse `DB` en **Bindings**, dentro de **Production**. Después sube el zip otra vez |
| Conecta teléfonos, pero no lee fotos ni propone preparaciones | Falta `AI` en **Bindings**, o falta subir el zip después de agregarlo |
| Al leer una foto dice que el servicio no admite más conexiones | Sube `MAX_CASAS`. Cada teléfono sin conectar que lee fotos ocupa una conexión |
| Se acabó el cupo de fotos | El contador se reinicia a las 00:00 UTC, a las 21:00 en Chile en verano y a las 20:00 en invierno |
| "El servicio no admite más conexiones" | Llegaste al límite de `MAX_CASAS`. Las conexiones sin uso por 180 días se liberan solas |
| El APK no conecta teléfonos | Lo armaste sin la dirección de tu copia |

## Costo

En el plan gratis, Cloudflare detiene el servicio al llegar al límite diario y no cobra. Las fotos y las preparaciones usan [Workers AI](https://developers.cloudflare.com/workers-ai/platform/pricing/) y la conexión usa [D1](https://developers.cloudflare.com/d1/platform/pricing/). En un plan de pago, Cloudflare cobra lo que uses sobre el límite.

## Borrar todo

En la app, elige **Dejar de compartir** para borrar los datos compartidos. Después elimina en Cloudflare el proyecto y la base `alforja`. Cada teléfono conserva lo suyo hasta que borres la app.
