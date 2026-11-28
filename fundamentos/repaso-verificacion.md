---
title: "Repaso razonado de la verificación de Fundamentos"
permalink: /fundamentos/repaso-verificacion.html
---

# Repaso razonado de la verificación de Fundamentos

Esta lectura conecta las respuestas de los tests A y B para que puedas explicar una decisión aunque cambien los nombres y las opciones. Recorre las 28 preguntas por conceptos. Conviene detenerse especialmente en cuatro distinciones: archivos frente a objetos, acceso al backup frente a acceso a su clave, eventos frente a workflows y listar objetos frente a descargar su contenido.

Lee cada ejemplo pensando: ¿qué requisito manda?, ¿qué componente lo satisface? y ¿qué dependencia podría seguir fallando?

## 1. Identificar un recurso no significa poder usarlo

*Preguntas A03, A09, B07 y B13.*

Un recurso existe dentro de un contexto. Para una instancia EC2 necesitas situar **cuenta, región y recurso**; para entender una petición también necesitas identificar el **principal** que llama y la **acción** que intenta realizar.

El ARN `arn:aws:ec2:eu-west-1:444455556666:instance/i-0123456789abcdef0` identifica una instancia, una región y una cuenta. No contiene su IP, su AZ, su estado actual ni los permisos de quien está leyendo el ARN. Saber el nombre completo de una máquina no demuestra que esté encendida o que puedas administrarla.

Una etiqueta como `Environment=training` permite organizar recursos y puede ayudar a atribuir costes cuando se configura como etiqueta de asignación. La etiqueta sola no crea una cuenta ni una frontera de aislamiento. Un perfil de CLI reúne configuración de acceso; tampoco crea esa frontera.

Con infraestructura como código hay tres pasos distintos: **describir, aplicar y verificar**. Guardar una plantilla CloudFormation válida no crea la cola que describe. Hay que desplegarla en el contexto previsto y comprobar el resultado. Incluso una cola creada correctamente necesita permisos adecuados para que la aplicación la use.

También hay que separar **control plane** y **data plane**. Crear o configurar recursos pertenece al primero; usar sus datos o atender tráfico pertenece al segundo. Durante ciertos incidentes puede fallar el despliegue de recursos mientras la aplicación ya provisionada continúa atendiendo. Depende del servicio y del incidente: no es una garantía de independencia absoluta.

**Para explicarlo sin opciones:** distingue qué recurso es, dónde está, quién llama, qué intenta hacer y si estás administrando infraestructura o usando datos.

## 2. La disponibilidad depende de todo el camino

*Preguntas A01, A11, B03 y B10.*

Dos servidores web en dos AZ no bastan para mantener una tienda operativa si ambos dependen de una base de datos que solo está en una de ellas. Si cae esa zona, el servidor web superviviente puede mostrar una página, pero no necesariamente registrar pedidos. Hay que seguir la ruta completa: entrada, aplicación, estado y datos.

La redundancia necesita también **capacidad útil** y un mecanismo de recuperación. La zona superviviente debe poder absorber la carga y la aplicación debe reconectarse a la base tras el failover. Contar iconos duplicados en un diagrama no demuestra que el servicio sobreviva.

Si coordinas la misma zona física entre cuentas, compara el **AZ ID**. Un nombre visible como `eu-west-1a` puede tener asignaciones distintas; que coincidan la región y la letra no demuestra por sí solo la misma ubicación física.

Un volumen **EBS pertenece a una AZ**. Si recreas una instancia en otra zona, no conectas directamente el volumen original cruzando AZs. Si dispones de un snapshot utilizable, puedes crear desde él un volumen nuevo en la zona de destino. Recuperas el estado de ese snapshot, no necesariamente todas las escrituras posteriores.

La ubicación también importa por residencia de datos. Si la restricción incluye datos, backups y logs, debes comprobar los destinos de todos ellos. Elegir la región de menor latencia no autoriza a incumplir esa condición, y una etiqueta con el nombre de una región no cambia dónde se guarda la información.

**Para explicarlo sin opciones:** ante un fallo de AZ, describe qué sigue funcionando, dónde están sus datos y cómo vuelve a usarlos.

## 3. Un servicio gestionado conserva responsabilidades del cliente

*Preguntas A06, A13, B02 y B11.*

AWS puede operar la infraestructura y tú seguir administrando código, datos, permisos y configuración. La responsabilidad se decide por la **capa concreta**, no simplemente porque el servicio sea gestionado.

En Lambda con imagen de contenedor, si una librería empaquetada es vulnerable, debes actualizarla, reconstruir la imagen y desplegar la versión corregida. AWS administra la infraestructura de ejecución; no reescribe automáticamente tus dependencias dentro de esa imagen.

En RDS, si la aplicación conecta, se autentica en PostgreSQL y recibe un error de privilegios al hacer `SELECT`, el indicio apunta a los permisos SQL sobre la tabla. Tú sigues administrando esos usuarios y privilegios. Cambiar rutas sin atender el error observado no resuelve el permiso ausente.

El cifrado debe revisarse **por tramo**. HTTPS entre navegador y balanceador protege ese salto. Si el balanceador termina TLS y reenvía por HTTP a EC2, el siguiente salto queda sin cifrar. Si el requisito exige proteger todo ese recorrido, también necesitas cifrado entre balanceador y destino. Cifrar el disco no cifra una conexión HTTP.

### Acceso al backup y acceso a KMS

Un backup intacto puede ser irrecuperable para tu operador si no puede utilizar la clave necesaria. Hay dos preguntas diferentes: ¿puede acceder a la copia? y ¿puede usar la clave para recuperar sus datos?

Por eso A13 requería **mantener disponible la clave** y **configurar y probar el acceso del rol de recuperación**. Poder leer el almacenamiento no concede automáticamente los permisos KMS necesarios. Crear más copias con la misma dependencia de clave inutilizable no corrige el problema.

Una prueba de recuperación debe hacerse con la identidad que realmente restaurará. Que un administrador con otros permisos pueda hacerlo no demuestra que el procedimiento del equipo funcione.

**Para explicarlo sin opciones:** un backup recuperable necesita datos, clave utilizable, permisos y un procedimiento probado.

## 4. Cada salto necesita su autorización

*Preguntas A02, A14, B05 y B08.*

**Autenticación** identifica al llamante. **Autorización** decide si puede realizar una operación sobre un recurso. Tener credenciales temporales válidas no concede todas las acciones. Si no existe autorización aplicable para leer un objeto privado, la petición puede quedar en **implicit deny** aunque nadie haya escrito un `Deny` explícito.

Un rol tiene dos preguntas centrales. La **trust policy** establece quién puede asumirlo y bajo qué condiciones. Las políticas de permisos establecen qué puede hacer la sesión una vez asumido.

En GitHub Actions con OIDC debes restringir la confianza al repositorio y rama o entorno previstos, y limitar los permisos de despliegue. Una sesión corta no arregla una confianza abierta a otros repositorios.

En S3 → Lambda → bucket de resultados hay dos operaciones. Para la invocación, se autoriza al S3 previsto en la política basada en recurso de la función. Después, el código de Lambda utiliza su **execution role** para escribir resultados. Configurar el evento no concede automáticamente ese permiso de escritura.

### Listar y descargar son permisos distintos

Si una herramienta solo necesita conocer las claves bajo `reports/`, no necesita permiso para leer el contenido de esos objetos.

- **`s3:ListBucket`** actúa sobre el bucket: `arn:aws:s3:::example-study-bucket`. Una condición adecuada con **`s3:prefix`** puede acotar el listado solicitado.
- **`s3:GetObject`** actúa sobre objetos, por ejemplo `arn:aws:s3:::example-study-bucket/reports/*`, y permite recuperar su contenido.

La acción y el tipo de recurso deben encajar. Para el requisito de B08, la solución era ListBucket sobre el ARN del bucket, con la condición de prefijo y sin conceder GetObject. Usar un ARN de objetos con ListBucket no sustituye esa estructura.

**Para explicarlo sin opciones:** poder ver que existe un informe no implica poder descargarlo; poder asumir un rol no implica poder hacer cualquier cosa.

## 5. Elegir servicios por la interfaz y el trabajo que realizan

*Preguntas A04, A08, B01 y B12.*

### EFS, EBS y S3

Si una aplicación Linux usa un montaje **NFS compartido** y no quieres cambiar su código, necesita una interfaz de sistema de archivos compatible: **EFS** encaja en ese requisito.

**S3** guarda objetos identificados por bucket y clave y se utiliza mediante operaciones de API. Las barras en `reports/2026/result.csv` organizan la clave como prefijos; no convierten el bucket en un montaje NFS equivalente. **EBS** ofrece bloques que una instancia utiliza como disco y su conexión está ligada a una AZ.

La pregunta decisiva es qué operaciones espera la aplicación. Guardar datos es una descripción demasiado amplia para elegir un servicio.

### SQS, SNS, EventBridge y Step Functions

Imagina un pedido que debe llegar a facturación y correo. Si ambos equipos necesitan conservar su propio trabajo pendiente, **SNS con una cola SQS independiente por equipo** permite distribuir el evento y mantener backlogs separados. Dos consumidores de una sola cola compiten por los mensajes; no obtienen por ese diseño una copia independiente para cada equipo.

Ahora imagina que solo ciertos tipos de evento deben iniciar un proceso. **EventBridge** aplica reglas y dirige eventos a destinos. Una vez iniciado el proceso, **Step Functions** puede describir validar, cobrar, decidir según el resultado y reintentar ante fallos.

Esta era la distinción de B01: **seleccionar y dirigir un evento** frente a **coordinar los pasos de un proceso**. SQS conserva encargos, SNS distribuye notificaciones, EventBridge enruta eventos y Step Functions orquesta. Pueden colaborar en una misma arquitectura.

Para auditoría, identifica también el tipo de evento. Una lectura S3 `GetObject` es un **data event**. No verla en el historial de eventos de administración de CloudTrail no demuestra que nadie haya leído el objeto. Debes configurar y verificar el registro correspondiente; activarlo después no reconstruye llamadas que nunca se registraron.

**Para explicarlo sin opciones:** describe la interfaz que espera la aplicación o el trabajo concreto que hace cada servicio antes de elegir su nombre.

## 6. Recuperar servicio, recuperar datos y procesar más trabajo

*Preguntas A05, A10, B06 y B14.*

**RTO** limita cuánto tiempo de interrupción se tolera. **RPO** limita cuánto puedes retroceder en los datos, medido en tiempo.

En A05 el fallo ocurre a las 14:00, el punto recuperable es de las 13:56 y se vuelve a atender a las 14:42. El retroceso es de cuatro minutos: cumple RPO 5. La interrupción dura 42 minutos: supera RTO 30 en doce. Una copia reciente no asegura una restauración rápida.

La réplica tampoco sustituye al histórico recuperable. Si ejecutas un borrado SQL y se replica, la otra copia puede estar sana y disponible, pero contener el mismo borrado. Para volver a un estado anterior necesitas backups o recuperación a un punto en el tiempo apropiados y probados.

En una decisión, los requisitos obligatorios filtran opciones **antes** de optimizar coste. Si se exige failover automático, una promoción manual documentada no cumple. Compara después el coste completo de las alternativas que sí satisfacen esa condición.

Y antes de escalar, localiza el cuello de botella. Si PostgreSQL está saturado y los informes necesitan sus joins, añadir workers ilimitados puede empeorar la situación. Una cola puede absorber el pico mientras un número controlado de workers procesa los informes. Aun así, debes medir espera y trabajos terminados por unidad de tiempo: un `202 Accepted` rápido confirma aceptación, no entrega del resultado.

**Para explicarlo sin opciones:** una arquitectura puede recuperar rápido pero perder demasiados datos, o aceptar trabajo rápido pero tardar demasiado en terminarlo.

## 7. Costes y prácticas: comprobar el sistema completo

*Preguntas A07, A12, B04 y B09.*

El coste de una arquitectura incluye sus dependencias. Dos propuestas con el mismo EC2 pueden tener costes distintos por NAT, balanceadores, almacenamiento, peticiones, tráfico o retención de logs. Contar servicios o comparar solo el tamaño de la instancia deja fuera parte del diseño.

Los compromisos como Savings Plans se evalúan sobre demanda **medida y elegible**, revisando sus condiciones. Un pico puntual no demuestra que necesites mantener ese nivel de gasto durante el compromiso. Tampoco convierte el exceso de uso ni todos los servicios de AWS en gratuitos.

En la limpieza de un laboratorio, revisa qué mantiene vivos los recursos. Si Auto Scaling espera dos instancias, terminar las máquinas puede hacer que aparezcan sustitutas. Hay que ajustar o retirar la configuración de recreación del laboratorio y después comprobar las dependencias que queden.

Por último, un emulador aporta evidencia del flujo local que implementa. Que una aplicación use bien sus APIs S3 y SQS no demuestra que tus políticas IAM y tus rutas VPC funcionen en AWS. Cada resultado tiene un alcance: comprueba en el entorno adecuado la propiedad que quieres validar.

**Para explicarlo sin opciones:** pregunta qué recursos siguen activos, por qué se facturan y qué ha demostrado realmente cada prueba.

## Cierre de la lectura

Sin volver arriba, intenta explicar estas cuatro situaciones:

1. Una aplicación necesita un montaje NFS compartido sin cambiar su código. ¿Por qué eliges EFS frente a S3?
2. Puedes leer un backup cifrado. ¿Qué falta comprobar antes de darlo por recuperable?
3. Un evento debe activar un proceso con decisiones y reintentos. ¿Qué función cumplen EventBridge y Step Functions?
4. Solo necesitas enumerar claves de un prefijo S3. ¿Qué acción, recurso y condición revisas, y por qué no necesitas GetObject?

Si puedes justificar esas diferencias con tus palabras, habrás reforzado las distinciones de los cuatro errores de la verificación. Retómalas al estudiar almacenamiento: los conceptos vuelven a aparecer con más detalle.

[Verificación A y B](verificacion.md) · [Todos los tests](tests.md) · [Índice y siguientes bloques](../README.md)
