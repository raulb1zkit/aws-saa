---
title: "S3 objetos y consistencia"
study_block: almacenamiento
study_order: 1
permalink: /almacenamiento/01-s3-objetos-y-consistencia.html
---

# 01. Pensar en objetos con Amazon S3

**Al terminar podrás** decidir cuándo usar la API de objetos de S3, distinguir bucket, clave y versión, y explicar qué garantiza la consistencia sin confundirla con transacciones o caché. Tiempo orientativo: **20–25 minutos**.

## De un fichero a una operación sobre un objeto

Una aplicación de informes genera un PDF y lo guarda con la clave `customers/42/reports/november.pdf`. En S3, el bucket contiene el objeto y la clave lo identifica dentro de ese bucket. La aplicación puede enviar una operación `PutObject`, consultar metadatos con `HeadObject` y recuperar contenido con `GetObject`.

El objeto reúne contenido y metadatos, como su tipo de contenido. Las etiquetas permiten clasificarlo y aplicar determinadas reglas. Si habilitas versionado, varias versiones pueden compartir bucket y clave, distinguiéndose por su identificador de versión.

Las barras de una clave sirven para organizar prefijos. No crean por sí solas directorios con todas las operaciones de un sistema de archivos. Una operación de “renombrar” un objeto de un bucket de propósito general suele implicar copiarlo a otra clave y borrar la anterior. Eso importa si una aplicación hace miles de pequeños cambios esperando semántica de disco.

**La interfaz es parte del requisito.** Un programa diseñado para pedir y enviar objetos encaja en S3. Un programa que exige un montaje NFS compartido requiere estudiar un servicio o una capa de archivos compatible. En este bloque nos centramos primero en la API de objetos de los **general purpose buckets**; no hay que atribuirles automáticamente las funciones de otros tipos de bucket o de capas de acceso a archivos.

## Región y tipos de bucket

Elige la región por residencia, latencia, funciones disponibles y recuperación. El nombre o el ARN no sustituyen esa decisión. Dar acceso a un usuario de otro país no equivale por sí solo a configurar otra réplica regional; una descarga o una caché sí añade otro recorrido y otra copia que debes considerar si el requisito las limita.

Los buckets de propósito general son el punto de partida para las clases de almacenamiento habituales. Los **directory buckets** se asocian a funciones y modelos distintos, como **S3 Express One Zone**. Reconoce ese nombre cuando un caso exija acceso a objetos de muy baja latencia próximo al cómputo y acepte un dominio de fallo de una zona. No traslades sin comprobar reglas de un tipo de bucket al otro.

La ubicación y la clase son decisiones relacionadas pero diferentes. Un bucket regional puede contener objetos en clases con diseños de redundancia diferentes. Más adelante compararemos S3 Standard y One Zone-IA.

## Qué significa strong consistency

Para operaciones de objetos de S3, una escritura confirmada se refleja en las lecturas y listados posteriores. Si recibes éxito al subir el informe y después lo lees o listas, no necesitas introducir una espera arbitraria para que “S3 se entere”. Esto también importa al sobrescribir y borrar objetos.

Una actualización de una clave es atómica: una lectura concurrente obtiene un estado completo, no medio PDF antiguo mezclado con medio PDF nuevo. Sin embargo, **varias claves no se convierten en una única transacción de aplicación**. Si actualizas un PDF y luego un índice JSON, puede existir un intervalo en que solo una de esas operaciones se haya completado.

Ejemplo: el PDF cambia correctamente, pero el proceso se interrumpe antes de publicar su referencia en el índice. La consistencia de S3 no ejecuta la segunda petición que tu código nunca llegó a enviar. Puedes diseñar una publicación por versiones, validar el conjunto o usar otro componente para coordinar el estado. La elección depende del flujo.

Una CDN o un navegador pueden conservar una copia anterior según sus reglas de caché. Si la lectura directa a S3 devuelve el objeto actualizado pero la web muestra el antiguo, investiga esa caché; no asumas un fallo de consistencia del origen.

## Lo que puedes deducir de una respuesta

| Observación | Qué demuestra | Qué no demuestra |
| --- | --- | --- |
| `PutObject` devuelve éxito. | Esa escritura se ha aceptado correctamente. | Que una función posterior haya terminado o que una réplica remota ya esté actualizada. |
| Puedes listar la clave. | La identidad puede realizar ese listado en su contexto. | Que tenga permiso para descargar el contenido. |
| El PDF se descarga. | Esa petición puede recuperar ese objeto. | Que el cliente pueda borrarlo o acceder a otra versión. |
| La aplicación devuelve `202 Accepted`. | El contrato de la aplicación puede indicar aceptación de trabajo. | Que S3 o el procesamiento ya hayan completado todo el flujo. |

## Un diseño inicial razonado

Para informes descargables, una opción es que la aplicación escriba objetos con claves que incluyan el cliente y el informe. Los usuarios consultan el estado mediante la aplicación y obtienen acceso al informe cuando está listo. La aplicación conserva el control de autorización y evita convertir todo el bucket en público para resolver una descarga individual.

No estás eligiendo S3 porque “guarda cosas”. Lo eliges porque el resultado es un objeto recuperable por clave, no una base de datos que recibe actualizaciones de registros ni un disco que una aplicación modifica por bloques.

## Comprueba que lo puedes explicar

**An upload succeeds, but a CloudFront viewer still receives an older file. Does this prove that S3 provides eventual consistency?**

<details class="quiz-answer" lang="es">
<summary>Ver el razonamiento</summary>
<p>No. Una caché intermedia puede conservar la versión anterior. Comprueba el objeto directamente en el origen y revisa claves de caché, nombres y caducidad antes de atribuirlo a S3. La consistencia del origen y la política de caché son cuestiones diferentes.</p>
</details>

**Two objects must change together. Does atomic replacement of one key provide an atomic transaction across both keys?**

<details class="quiz-answer" lang="es">
<summary>Ver el razonamiento</summary>
<p>No. Cada operación puede completarse o fallar por separado. Diseña cómo publicar, detectar o recuperar un conjunto incompleto. La consistencia fuerte no convierte varias peticiones en una transacción de negocio.</p>
</details>

## Fuentes

Revisadas el **30 de noviembre de 2026**.

- [Modelo de objetos y consistencia de S3](https://docs.aws.amazon.com/AmazonS3/latest/userguide/Welcome.html#ConsistencyModel)
- [Guía de elección de almacenamiento](https://docs.aws.amazon.com/decision-guides/latest/decision-guides/choosing-aws-storage-service.html)
- [Tipos de clases y S3 Express One Zone](https://docs.aws.amazon.com/AmazonS3/latest/userguide/storage-class-intro.html)

[Índice del bloque](index.md) · [Siguiente lectura: acceso y cifrado](02-s3-acceso-y-cifrado.md)
