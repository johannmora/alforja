# Conecta Alforja a tu Cloudflare

Con esta guía tendrás tu propia copia de Alforja en internet, con teléfonos conectados, lectura de boletas por foto y preparaciones con lo que hay en Casa. Usas el plan gratis de Cloudflare. No necesitas programar ni registrar una tarjeta.

Reserva unos 20 minutos y un computador. El panel de Cloudflare está en inglés, así que los nombres de los botones aparecen aquí tal como se ven. Cloudflare los cambia cada cierto tiempo.

## Quién hace cada paso

Cada casa crea su propia copia, con su propia cuenta de Cloudflare. Una sola persona la crea y la administra. La otra solo instala la app en su teléfono.

| | Quien administra | La otra persona |
|---|---|---|
| Cuenta de Cloudflare | Sí | No la necesita |
| Computador | Sí, para crear y actualizar la copia | No lo necesita |
| Qué hace | Los pasos 1 a 9 de esta guía | [Instala Alforja en su teléfono](instalar.md) y acepta la invitación |
| Con iPhone | App web, desde Safari | App web, desde Safari |
| Con Android | App web desde Chrome, o APK | App web desde Chrome, o el APK que le envíes |

La app web se instala desde el navegador y queda con su propio ícono, sin pasar por App Store ni Google Play. El APK es un archivo opcional para Android. Si dudas, usen la app web.

Los pasos 1 a 6 y el 9 se hacen en el computador. Los pasos 7 y 8, en los teléfonos.

## 1. Descarga la app

En tu computador, abre la [última versión publicada](https://github.com/johannmora/alforja/releases/latest). En **Assets**, elige `Alforja-web-1.4.2.zip` para descargarlo. No lo descomprimas y guárdalo, porque lo subirás de nuevo en los pasos 6 y 9.

Si tu computador lo descomprime solo, como puede hacer Safari en Mac, descárgalo con otro navegador.

Si prefieres armarlo tú, ejecuta `python web/armar_web.py` y el archivo queda en la carpeta del proyecto.

## 2. Crea tu cuenta

Entra a [dash.cloudflare.com/sign-up](https://dash.cloudflare.com/sign-up), crea la cuenta y confirma tu correo. Conviene activar la verificación en dos pasos en el perfil de tu cuenta de Cloudflare. Puedes hacerlo después.

## 3. Sube la app

1. En [dash.cloudflare.com](https://dash.cloudflare.com/?to=/:account/workers-and-pages), abre **Workers & Pages** y elige **Create application**, **Upload your static files**.
2. No subas el zip en esa pantalla, porque es la de Workers. Baja hasta "Need to use the legacy Pages workflow?" y elige **Continue to Pages**.
3. En **Drag and drop your files**, elige **Get started**.
4. Escribe un nombre para el proyecto y elige **Create project**. El nombre será parte de tu dirección, por ejemplo `https://mi-proyecto.pages.dev`. No incluyas tu nombre ni tu apellido.
5. Arrastra el zip, espera el mensaje "All files were successfully uploaded" y elige **Deploy site**.

Si **Create project** muestra "An unknown error occurred", elígelo otra vez.

Abre la dirección principal, con la forma `https://mi-proyecto.pages.dev`. Cloudflare también muestra otra con un código delante para cada publicación. No la uses para instalar.

Alforja ya funciona, pero todavía no conecta teléfonos, no lee fotos ni propone preparaciones.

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

Cloudflare aplica los cambios del paso 5 en la siguiente publicación. En tu proyecto elige **Create deployment**, selecciona **Production**, sube el mismo zip y elige **Save and deploy**. Cuando Cloudflare indique que terminó, sigue con los teléfonos.

## 7. Instala Alforja en tu teléfono

Envíate la dirección principal por WhatsApp o correo, ábrela en el teléfono y sigue los pasos que correspondan:

- [iPhone](instalar.md#iphone), desde Safari
- [Android](instalar.md#android), desde Chrome
- [Android con APK](instalar.md#android-con-apk), si [armas el tuyo](#apk-para-android)

Para probar las fotos, entra a **Casa**, toca **Leer boleta** y saca o elige la foto de una boleta. La primera vez, la app pide permiso para enviar la foto.

## 8. Invita a la otra persona

1. Envíale tu dirección y [los pasos para instalar Alforja](instalar.md). Si va a usar el APK, envíale el archivo.
2. Cuando la tenga instalada, abre **Plan** en tu teléfono, baja hasta el final y toca **Agregar persona**. Elige **Invitar** y toca **Enviar invitación**.
3. La otra persona copia el mensaje completo. En su teléfono abre **Plan**, baja hasta el final, toca **Agregar persona** y elige **Tengo una invitación**. Si el mensaje no aparece, toca **Pegar**. Después toca **Conectar**.

Los teléfonos quedaron conectados cuando aparece **Conectado con** y el nombre de la otra persona. Las [capturas de cada pantalla](instalar.md#conecta-los-dos-teléfonos) están en la guía de instalación.

Los dos teléfonos deben usar la misma dirección, y el APK debe estar armado con ella. Quien tenga la invitación puede ver el menú, así que envíala solo a esa persona.

## 9. Limita quién usa tu copia

Tu dirección es pública. Quien la conozca puede instalar Alforja desde ella, aunque no le hayas enviado una invitación.

| Qué puede hacer alguien con tu dirección | Sin configurar | Con `MAX_CASAS` en 1 |
|---|---|---|
| Ver tus comidas o tu menú | No | No |
| Planificar y registrar en su propio teléfono | Sí | Sí |
| Conectar otros teléfonos, leer fotos de boletas o pedir preparaciones | Sí, con tu cupo de Cloudflare | No |

Los teléfonos conectados entre sí cuentan como un solo grupo. Tú y la otra persona son uno, por eso el valor es `1`.

Conecta primero los dos teléfonos. Después, en el computador:

1. En Cloudflare, abre **Workers & Pages**, entra a tu proyecto y elige **Settings**, **Variables and secrets**, en **Production**.
2. Toca **Add**, agrega `MAX_CASAS` con el valor `1` y elige **Save**.
3. Sube el mismo zip, como en el paso 6. El límite rige desde esa publicación.

Tus teléfonos siguen conectados y nadie más puede conectarse. Si una de las dos personas cambia de teléfono, la otra le envía la invitación de nuevo desde **Perfil**, **Come contigo**. El teléfono nuevo entra al mismo grupo, así que no cambias el límite. Los pasos están en [Pasa tus datos a otro teléfono](instalar.md#pasa-tus-datos-a-otro-teléfono).

Si pierden los dos teléfonos, o si usas Alforja sin otra persona y cambias de teléfono, sube `MAX_CASAS` a `2` y publica. Conecta el teléfono nuevo, vuelve a dejarlo en `1` y publica otra vez.

| Variable | Qué limita | Sin configurar |
|---|---|---|
| `MAX_CASAS` | Grupos de teléfonos conectados | 50 |
| `MAX_FOTOS` | Fotos de boletas por día, entre todas las personas que usen tu dirección | 40 |
| `MAX_IDEAS` | Veces por día que se piden preparaciones con lo que hay en Casa, entre todas las personas que usen tu dirección | 40 |

Un teléfono sin conectar que lee una foto o pide preparaciones también ocupa un grupo. Si aun así se gasta tu cupo, baja `MAX_FOTOS` y `MAX_IDEAS` (el mínimo es 1) o quita `AI`.

## APK para Android

Es opcional, porque en Android también puedes instalar la app web desde Chrome. Arma el APK en tu computador con la dirección de tu copia:

```sh
python android/armar_apk.py https://mi-proyecto.pages.dev
```

Necesitas las herramientas que indica el [README](../README.es.md#ejecútala-en-tu-computador). La primera vez se crea una llave de firma en `~/.android/alforja`. Respáldala, porque sin ella no podrás actualizar la app.

El mismo archivo sirve para los dos teléfonos. Envíalo por mensaje y sigue los pasos de [Android con APK](instalar.md#android-con-apk).

## Cuando salga una versión nueva

Revisa de vez en cuando la [última versión publicada](https://github.com/johannmora/alforja/releases/latest). Si es más nueva que la tuya, descarga el zip y súbelo con **Create deployment**, igual que en el paso 6. Los datos de los teléfonos y la base se conservan mientras uses el mismo proyecto. En la app web, cada persona toca **Actualizar** cuando la app avisa. Si armaste el APK, ármalo de nuevo con la misma llave y envíalo otra vez.

## Si algo falla

| Qué ves | Qué revisar |
|---|---|
| La app abre, pero no conecta teléfonos | La base debe llamarse `DB` en **Bindings**, dentro de **Production**. Después sube el zip otra vez |
| Conecta teléfonos, pero no lee fotos ni propone preparaciones | Falta `AI` en **Bindings**, o falta subir el zip después de agregarlo |
| Se acabó el cupo de fotos | El contador se reinicia a las 00:00 UTC, a las 21:00 en Chile en verano y a las 20:00 en invierno |
| "El servicio no admite más conexiones" | Llegaste al límite de `MAX_CASAS`. Si es un teléfono de tu casa, conéctalo con una invitación, porque así entra a tu grupo. Los grupos sin uso por 180 días se liberan solos |
| El APK no conecta teléfonos | Lo armaste sin la dirección de tu copia |

## Costo

En el plan gratis, Cloudflare detiene el servicio al llegar al límite diario y no cobra. Las fotos y las preparaciones usan [Workers AI](https://developers.cloudflare.com/workers-ai/platform/pricing/) y la conexión usa [D1](https://developers.cloudflare.com/d1/platform/pricing/). En un plan de pago, Cloudflare cobra lo que uses sobre el límite.

## Borrar todo

En la app, elige **Dejar de compartir** para borrar los datos compartidos. Después elimina en Cloudflare el proyecto y la base `alforja`. Cada teléfono conserva lo suyo hasta que borres la app.
