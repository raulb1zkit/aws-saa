---
title: "Versiones réplicas y protección"
study_block: almacenamiento
study_order: 3
permalink: /almacenamiento/03-s3-versiones-y-proteccion.html
---

# 03. Proteger los datos frente a errores y fallos

**Al terminar podrás** explicar qué hace un delete marker, cuándo necesitas replicación y por qué conservar una copia no equivale a hacerla inmutable o recuperable. Tiempo orientativo: **25–30 minutos**.

## Antes de elegir protección, nombra el fallo

Compara cuatro problemas: una persona sobrescribe una factura, un proceso borra miles de claves, una región queda inaccesible y un operador intenta eliminar pruebas que deben conservarse. Todos afectan a datos, pero no piden exactamente el mismo control.

El **versionado** conserva estados de un objeto. La **replicación** crea otra ubicación de determinados objetos. Una estrategia de **backup** organiza puntos recuperables y su retención. La **inmutabilidad** protege versiones frente a cambios o borrados durante condiciones de retención. Puedes necesitar varias capas en el mismo diseño.

## Versionado con una secuencia concreta

En un bucket con versionado habilitado, subes `invoice.pdf` y se crea V1. Más tarde subes contenido nuevo con la misma clave y aparece V2, que pasa a ser la versión actual. V1 permanece como versión no actual.

Un borrado normal sin indicar versión añade un **delete marker**. Un GET corriente deja de devolver la factura, pero V1 y V2 pueden seguir almacenadas. Con autorización adecuada puedes recuperar una versión concreta o restaurar su visibilidad, por ejemplo retirando el marcador que estaba ocultándola.

Borrar una **versión específica** puede eliminar permanentemente esos datos si no hay un control que lo impida. Por tanto, habilitar versionado no neutraliza a un principal que tenga permisos para destruir todas las versiones.

Las versiones guardadas ocupan almacenamiento. Una limpieza que solo borra lo visible puede dejar versiones y marcadores. Las reglas de ciclo de vida deben tratar los objetos actuales y los no actuales según el objetivo de conservación.

## Replicar a otra ubicación

**Same-Region Replication (SRR)** copia entre buckets de la misma región. **Cross-Region Replication (CRR)** lo hace entre regiones. La replicación habitual es asíncrona: una escritura confirmada en origen no significa que la copia de destino ya esté lista.

Necesitas versionado y permisos de replicación adecuados; pueden intervenir otra cuenta y claves KMS. La regla define qué objetos entran en su alcance. Para los objetos que ya existían antes de configurar la replicación, reconoce **S3 Batch Replication** en lugar de suponer que la regla de replicación en vivo recorre automáticamente todo el histórico.

El comportamiento de borrados requiere precisión. Los delete markers pueden replicarse según configuración y elegibilidad; la eliminación permanente de una versión de origen no se replica como un borrado equivalente de esa versión en destino. No resumas todo como “replica siempre los borrados” ni como “jamás propaga borrados”.

Una copia regional adicional puede ayudar ante un incidente regional, pero la aplicación todavía necesita saber dónde leer, con qué permisos y qué claves usar. También debes observar retrasos y probar qué datos están realmente disponibles en destino.

## Object Lock y retención

**S3 Object Lock** añade un modelo **WORM**, write once, read many, sobre versiones de objetos en un bucket con versionado. Permite conservar una versión protegida durante una retención o un legal hold.

- En modo **Governance**, un principal con autorización especial y el mecanismo de bypass adecuado puede saltarse ciertas protecciones de retención.
- En modo **Compliance**, una versión protegida no puede borrarse ni acortarse su retención durante el periodo, ni siquiera usando root.
- Un **legal hold** no lleva una fecha de expiración; permanece hasta que un principal autorizado lo retire. Puede coexistir con la retención.

La protección afecta a la versión. No impide subir otra versión con la misma clave ni garantiza que un GET sin versión muestre la versión protegida: puede aparecer un marcador de borrado por encima. Conservación y visibilidad son cuestiones distintas.

El modo y la duración deben responder a un requisito real. Esta lectura se estudia sin activar retenciones en una cuenta: no hace falta crear datos que no puedas retirar para comprender la decisión.

## Recuperación con identidad y claves

Imagina que conservas los estados necesarios para recuperar una factura y replicas a otra región, pero el rol de recuperación no puede usar la clave de destino. El diagrama tiene dos copias y el procedimiento sigue fallando.

Una recuperación útil combina **punto de datos, ubicación, autorización, clave y procedimiento**. Comprueba el RPO observando la antigüedad del punto recuperable y el RTO midiendo hasta que la aplicación vuelve a prestar servicio. Añadir CRR u Object Lock no demuestra por sí solo ambos objetivos.

**AWS Backup** permite centralizar planes y puntos de recuperación para servicios compatibles. No sustituye una comprobación de qué recurso entra en el plan, qué modalidad se ha configurado y si se puede restaurar. Retomaremos el diseño completo en la última lectura.

## Comprueba la distinción

**A version is under Object Lock retention. A normal DELETE adds a delete marker. Has the protected version necessarily been destroyed?**

<details class="quiz-answer" lang="es">
<summary>Ver el razonamiento</summary>
<p>No. El marcador puede ocultar la clave para una lectura normal mientras la versión protegida permanece. Debes distinguir la versión y sus controles de la vista actual de la clave.</p>
</details>

**A company enables live CRR today and expects years of existing objects to appear automatically in the destination. What is missing?**

<details class="quiz-answer" lang="es">
<summary>Ver el razonamiento</summary>
<p>Un mecanismo para el histórico, como S3 Batch Replication, además de reglas, permisos y claves correctos. La replicación en vivo se aplica a nuevas escrituras elegibles; no presupongas una copia retroactiva de todo el bucket.</p>
</details>

## Fuentes

Revisadas el **30 de noviembre de 2026**.

- [Funcionamiento del versionado](https://docs.aws.amazon.com/AmazonS3/latest/userguide/versioning-workflows.html)
- [Replicación y Batch Replication](https://docs.aws.amazon.com/AmazonS3/latest/userguide/replication.html) y [requisitos](https://docs.aws.amazon.com/AmazonS3/latest/userguide/replication-requirements.html)
- [Qué se replica y qué no](https://docs.aws.amazon.com/AmazonS3/latest/userguide/replication-what-is-isnot-replicated.html)
- [Object Lock](https://docs.aws.amazon.com/AmazonS3/latest/userguide/object-lock.html)
- [AWS Backup](https://docs.aws.amazon.com/aws-backup/latest/devguide/whatisbackup.html)

[Índice del bloque](index.md) · [Anterior](02-s3-acceso-y-cifrado.md) · [Siguiente: clases y ciclo de vida](04-s3-clases-y-ciclo-de-vida.md)
