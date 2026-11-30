---
title: "S3 rendimiento y entrega"
study_block: almacenamiento
study_order: 5
permalink: /almacenamiento/05-s3-rendimiento-y-entrega.html
---

# 05. Subir, procesar y entregar objetos con eficiencia

**Al terminar podrás** distinguir multipart, caché y aceleración de transferencia, y diseñar el flujo entre S3, eventos y consumidores sin asumir entrega única. Tiempo orientativo: **20–25 minutos**.

## Primero mide qué parte tarda

“Subir un vídeo va lento” puede significar poco ancho de banda del cliente, una ruta larga, reintentos, procesamiento posterior o saturación de la propia aplicación. No se resuelve todo con la misma función de S3.

Distingue **latencia de una operación**, **throughput de transferencia** y **tiempo de finalización del flujo**. Si la carga ya está guardada pero la conversión tarda diez minutos, acelerar la subida no elimina ese tiempo de conversión.

## Multipart upload y recuperación de errores

**Multipart upload** divide un objeto en partes que pueden subirse de forma independiente y en paralelo. Se inicia la carga, se envían las partes y se solicita su finalización. Si falla una parte, puedes reintentar esa parte en lugar de comenzar de nuevo todo el vídeo.

La ventaja es especialmente útil en objetos grandes y redes inestables. AWS recomienda considerar multipart desde aproximadamente **100 MB**. El cliente debe elegir tamaños de parte compatibles con el tamaño final y los límites vigentes; los SDK y la CLI pueden encargarse de parte de este trabajo según su configuración.

Las partes de una carga incompleta pueden seguir almacenadas y facturándose. Completa o aborta la carga, y considera una regla de limpieza de cargas abandonadas. No confundas “el cliente dejó de enviar” con “se han retirado todos los datos parciales”.

Para comprobar integridad, utiliza las capacidades de **checksum** que correspondan a la operación. No asumas que cualquier ETag es siempre el MD5 del objeto: multipart y distintas modalidades de cifrado cambian lo que puedes deducir de él.

Los límites evolucionan. Antes de implementar una carga grande, consulta la referencia vigente de multipart en lugar de asumir el máximo de un material antiguo. El objetivo aquí es saber por qué dividir, reintentar y verificar, no memorizar una cifra descontextualizada.

## Paralelismo y lecturas parciales

Puedes aumentar conexiones y paralelismo para aprovechar recursos disponibles, pero el cliente, su CPU y la red también ponen límites. Una instancia con más capacidad de disco no corrige necesariamente un cuello de botella en la salida de red.

Un **byte-range GET** solicita un intervalo de bytes. Es útil si solo necesitas una parte o si una aplicación compatible organiza lecturas paralelas. El consumidor debe entender su formato y reconstruir lo necesario; cortar datos arbitrariamente no garantiza que un archivo comprimido pueda procesarse por cualquier fragmento.

Planifica reintentos con backoff y observa respuestas como `503 Slow Down`. Reintentar inmediatamente desde cientos de workers puede aumentar la presión. La medición debe incluir latencia, tasa de errores y capacidad del cliente.

## CloudFront y un origen privado

**CloudFront** entrega contenido mediante ubicaciones de borde y puede cachearlo. Para un catálogo con las mismas imágenes solicitadas por muchos usuarios, reduce viajes al origen. Las reglas de caché deben considerar qué datos son públicos, privados o personalizados.

Un diseño habitual mantiene el bucket privado y permite acceso desde la distribución mediante **Origin Access Control (OAC)** y una bucket policy apropiada. Si los objetos usan SSE-KMS, también hay que autorizar el uso pertinente de la clave. Los permisos del origen y la autorización del lector final son decisiones distintas.

OAC se aplica al origen S3 compatible, no al **S3 website endpoint** usado como custom origin. El endpoint de web estática no es intercambiable con el endpoint de la API. Si necesitas mantener privado el origen, comprueba esta elección antes de diseñar permisos.

Para un fichero actualizado, las claves con versiones en el nombre, por ejemplo `logo-v3.png`, permiten cambiar referencias sin depender de que toda caché abandone una clave vieja al mismo tiempo. También existen invalidaciones, con sus condiciones y posibles costes. No uses una caché compartida para datos privados sin diseñar correctamente su aislamiento y autorización.

## Transfer Acceleration tiene otro objetivo

**S3 Transfer Acceleration** utiliza puntos de entrada de borde y una ruta optimizada hacia S3 para transferencias a larga distancia. Puede ser relevante si usuarios de varios continentes cargan vídeos a un bucket central.

No es lo mismo que servir repetidamente una imagen desde la caché de CloudFront. Evalúa el beneficio con el patrón y las ubicaciones reales, y considera sus cargos. Tampoco duplica el bucket ni sustituye CRR como estrategia de copia regional.

## Un objeto puede iniciar trabajo

S3 puede publicar notificaciones hacia destinos compatibles como SQS, SNS, Lambda o EventBridge. La configuración de destino y sus permisos forman parte del diseño. Una notificación es un aviso para actuar; no ejecuta de forma atómica todas las operaciones del negocio.

La entrega es **al menos una vez** y el procesamiento no debe depender de un orden global garantizado. Un evento puede repetirse. Diseña idempotencia usando una identidad de trabajo adecuada —por ejemplo bucket, clave y versión cuando el flujo la utiliza— y registra si ese trabajo ya produjo su efecto.

Caso: el usuario sube una foto a `originals/`, un evento pone trabajo en una cola y un worker genera una miniatura en `thumbnails/`. Separa prefijos o buckets y filtra eventos para que escribir la miniatura no reactive indefinidamente el mismo procesamiento. Si el trabajo requiere decisiones y varios pasos con reintentos, reconoce el papel de Step Functions, no se lo atribuyas a la cola.

## Comprueba que lo puedes explicar

**A user’s upload is slow across continents, while repeated image downloads are also slow. Are multipart upload, Transfer Acceleration and CloudFront interchangeable fixes?**

<details class="quiz-answer" lang="es">
<summary>Ver el razonamiento</summary>
<p>No. Multipart mejora cómo divides y reintentas la carga; Transfer Acceleration puede mejorar la ruta de transferencia a larga distancia; CloudFront puede servir descargas repetidas desde caché. Mide el problema y aplica cada mecanismo al tramo que resuelve.</p>
</details>

## Fuentes

Revisadas el **30 de noviembre de 2026**.

- [Proceso y costes de multipart](https://docs.aws.amazon.com/AmazonS3/latest/userguide/mpuoverview.html) y [límites vigentes](https://docs.aws.amazon.com/AmazonS3/latest/userguide/qfacts.html)
- [Guías de rendimiento y lecturas por rango](https://docs.aws.amazon.com/AmazonS3/latest/userguide/optimizing-performance-guidelines.html)
- [Transfer Acceleration](https://docs.aws.amazon.com/AmazonS3/latest/userguide/transfer-acceleration.html)
- [CloudFront con origen S3 privado y OAC](https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/private-content-restricting-access-to-s3.html)
- [Checksums e integridad](https://docs.aws.amazon.com/AmazonS3/latest/userguide/checking-object-integrity.html)
- [Notificaciones de eventos S3](https://docs.aws.amazon.com/AmazonS3/latest/userguide/EventNotifications.html) y [destinos y duplicados](https://docs.aws.amazon.com/AmazonS3/latest/userguide/notification-how-to-event-types-and-destinations.html)

[Índice del bloque](index.md) · [Anterior](04-s3-clases-y-ciclo-de-vida.md) · [Siguiente: bloques y archivos](06-ebs-efs-y-fsx.md)
