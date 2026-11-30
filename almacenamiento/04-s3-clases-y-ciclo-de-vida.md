---
title: "Clases y ciclo de vida de S3"
study_block: almacenamiento
study_order: 4
permalink: /almacenamiento/04-s3-clases-y-ciclo-de-vida.html
---

# 04. Elegir clases de almacenamiento y automatizar su ciclo de vida

**Al terminar podrás** elegir por frecuencia de acceso, tiempo de recuperación y dominio de fallo, y explicar por qué bajar el precio por GB puede aumentar el coste total. Tiempo orientativo: **25–30 minutos**.

## Empieza por cómo se usarán los datos

Un vídeo que se reproduce todos los días, una factura consultada una vez al trimestre y un archivo legal recuperable al día siguiente tienen requisitos distintos. Antes de comparar precios, pregunta cuánto esperará el usuario, cuánto tiempo se conservará el objeto y si puede reconstruirse después de perder una AZ.

La **clase de almacenamiento** se asocia a objetos. No necesitas imaginar un bucket distinto para cada clase. Las reglas de ciclo de vida pueden actuar sobre grupos seleccionados por prefijo u otros filtros, sin que debas mover manualmente cada archivo.

## Comparación que debes saber razonar

| Clase | Acceso y uso orientativo | Condición que cambia la decisión |
| --- | --- | --- |
| **S3 Standard** | Acceso frecuente, con respuesta inmediata. | Referencia inicial cuando el uso es activo o incierto y aún no has justificado otra clase. |
| **S3 Standard-IA** | Acceso infrecuente que sigue requiriendo milisegundos. | Almacenamiento multizona, cargos de recuperación y permanencia mínima. |
| **S3 One Zone-IA** | Acceso infrecuente a datos recreables o con otra protección adecuada. | Almacena en una AZ; no protege frente a la pérdida física de esa zona. |
| **S3 Intelligent-Tiering** | Patrón desconocido o cambiante. | Automatiza niveles de acceso con monitorización; los niveles de archivo opcionales cambian la espera de recuperación. |
| **S3 Glacier Instant Retrieval** | Lecturas muy poco frecuentes que necesitan milisegundos. | Tiene costes de recuperación y duración mínima; “Glacier” no implica siempre esperar horas. |
| **S3 Glacier Flexible Retrieval** | Archivo con restauración asíncrona. | Debes iniciar la restauración y esperar; el nivel elegido cambia plazo y coste. |
| **S3 Glacier Deep Archive** | Conservación prolongada con recuperación que puede esperar horas. | No encaja en una descarga interactiva que deba empezar de inmediato. |
| **S3 Express One Zone** | Objetos con necesidades de latencia especialmente baja. | Usa directory buckets y una AZ; comprueba el riesgo admitido y la compatibilidad. |

No confundas **durability** con disponibilidad inmediata o protección multizona. Un diseño de una AZ tiene un dominio de fallo distinto de uno regional multizona aunque ambos anuncien alta durabilidad dentro de sus supuestos.

## Acceso infrecuente no significa archivo asíncrono

Standard-IA y Glacier Instant Retrieval permiten lectura inmediata. En Glacier Flexible Retrieval y Deep Archive necesitas un proceso de restauración antes de acceder al contenido. Para estas dos clases, la restauración proporciona una copia temporal accesible mientras se conserva el objeto archivado.

Ejemplo: el expediente puede estar archivado durante años y, cuando se solicita, quedar disponible durante el periodo de restauración elegido. Si la aplicación exige que toda consulta responda inmediatamente, no basta con que una copia restaurada respondiera rápido ayer: el diseño debe atender también la primera petición de un objeto todavía archivado.

En **Intelligent-Tiering**, los niveles habituales de acceso inmediato no deben confundirse con los niveles de archivo asíncrono que puedes activar. Es útil cuando no sabes qué objetos se volverán populares. No es una promesa de ahorro independiente del tamaño de los objetos, costes de monitorización y patrón real.

## Duración mínima y coste efectivo

A fecha de revisión, Standard-IA y One Zone-IA tienen una duración mínima facturable de **30 días**; Glacier Instant Retrieval y Flexible Retrieval, **90 días**; Deep Archive, **180 días**. Borrar o cambiar de clase antes puede generar cargos por la parte restante. No significa que todas esas clases bloqueen físicamente el borrado durante ese periodo.

Calcula almacenamiento, peticiones, transiciones, recuperación, tamaño mínimo facturable y transferencia aplicable. Muchos objetos pequeños y temporales pueden comportarse económicamente de forma distinta a unos pocos objetos grandes que permanecerán años.

Para un escenario real hay que usar la tarifa de región y modalidad correspondiente. Los días anteriores ayudan a reconocer la restricción, pero la respuesta arquitectónica empieza por el requisito de acceso y conservación.

## Lifecycle: transición y expiración

Una **transition** cambia la clase. Una **expiration** aplica la eliminación prevista por la regla. Define explícitamente qué objetos y estados cubre cada acción.

En un bucket con versionado habilitado, expirar la versión actual puede añadir un delete marker y conservar versiones anteriores. **NoncurrentVersionTransition** y **NoncurrentVersionExpiration** tratan las versiones no actuales. Una regla que solo atiende al estado actual no necesariamente elimina el histórico que genera coste.

También existe la acción para **abortar multipart uploads incompletos**: las partes que nunca llegaron a completarse requieren su propia limpieza. Una regla ordinaria de expiración de objetos terminados no sustituye esa acción.

La ejecución de Lifecycle es asíncrona. No la utilices como reloj exacto para retirar acceso a un documento a las 12:00:00. Los permisos, la aplicación y la retención necesitan responder al requisito que realmente tengas.

## Caso razonado

Una productora conserva originales irremplazables durante años. Los consulta mucho el primer mes y después pocas veces, pero cada consulta debe empezar inmediatamente. One Zone-IA no satisface por sí sola el requisito de soportar la pérdida de una AZ. Deep Archive tampoco cumple esa primera lectura inmediata. Evalúa clases multizona de acceso inmediato y compara el coste según la frecuencia posterior.

Si la empresa acepta cambiar el contrato y esperar a una restauración para material antiguo, entonces las clases de archivo asíncrono entran en la comparación. La respuesta cambia porque ha cambiado una restricción.

## Comprueba que lo puedes explicar

**An archive is rarely read, but the first read must be served immediately. Is Deep Archive automatically the best choice?**

<details class="quiz-answer" lang="es">
<summary>Ver el razonamiento</summary>
<p>No. Acceso infrecuente y espera tolerable son variables distintas. Deep Archive requiere restauración. Evalúa una clase de acceso inmediato que también cumpla la redundancia y conservación exigidas, y compara sus costes.</p>
</details>

## Fuentes

Revisadas el **30 de noviembre de 2026**.

- [Clases y condiciones de acceso](https://docs.aws.amazon.com/AmazonS3/latest/userguide/storage-class-intro.html)
- [Clases Glacier y duración mínima](https://docs.aws.amazon.com/AmazonS3/latest/userguide/glacier-storage-classes.html)
- [Intelligent-Tiering y niveles opcionales](https://docs.aws.amazon.com/AmazonS3/latest/userguide/intelligent-tiering-overview.html)
- [Acciones y filtros de Lifecycle](https://docs.aws.amazon.com/AmazonS3/latest/userguide/intro-lifecycle-rules.html)
- [Ejemplos de reglas de ciclo de vida](https://docs.aws.amazon.com/AmazonS3/latest/userguide/lifecycle-configuration-examples.html)

[Índice del bloque](index.md) · [Anterior](03-s3-versiones-y-proteccion.md) · [Siguiente: rendimiento y entrega](05-s3-rendimiento-y-entrega.md)
