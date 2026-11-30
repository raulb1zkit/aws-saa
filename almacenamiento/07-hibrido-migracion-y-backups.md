---
title: "Híbrido migración y backups"
study_block: almacenamiento
study_order: 7
permalink: /almacenamiento/07-hibrido-migracion-y-backups.html
---

# 07. Conectar almacenamiento local, migrar y recuperar

**Al terminar podrás** distinguir un servicio de transferencia, un acceso híbrido continuo y un plan de backup, y justificar una migración por interfaz, tiempo y recuperación. Tiempo orientativo: **25–30 minutos**.

## Mover datos no es servirlos con otra interfaz

Una empresa puede querer retirar un NAS, mantener su aplicación local usando almacenamiento en la nube o recibir ficheros de proveedores por SFTP. Los tres escenarios transfieren datos, pero el contrato es distinto.

Pregunta qué debe seguir funcionando **durante** el cambio y dónde se ejecutará la aplicación **después**. DataSync no convierte por sí solo un cliente NFS en un cliente S3; necesita un destino que encaje con la aplicación o un rediseño explícito de esta.

| Necesidad principal | Servicio a evaluar | Qué debes decidir además |
| --- | --- | --- |
| Copiar datos entre ubicaciones de almacenamiento compatibles. | **AWS DataSync**. | Origen, destino, permisos, red, verificación y corte final. |
| Mantener acceso local a objetos S3 mediante NFS o SMB y caché. | **S3 File Gateway**. | Caché, conectividad, visibilidad de cambios y compatibilidad del flujo. |
| Presentar volúmenes iSCSI con almacenamiento o copias en nube. | **Volume Gateway**. | Cached o stored y qué debe permanecer disponible localmente. |
| Conservar integración con software de backup que usa cintas. | **Tape Gateway**. | Archivo, restauración y plazo de recuperación. |
| Recibir o entregar archivos mediante protocolos como SFTP. | **AWS Transfer Family**. | Identidades, directorios lógicos y destino compatible S3 o EFS. |
| Centralizar protección de recursos compatibles. | **AWS Backup**. | Planes, selección, retención, permisos y restauración probada. |

## DataSync: un proyecto de copia con verificación

DataSync transfiere archivos u objetos entre ubicaciones compatibles, como un servidor NFS o SMB y servicios de almacenamiento AWS. Según origen, destino y modalidad, puede necesitar un agente. Gestiona tareas de transferencia y verificación; tú configuras el alcance, el acceso y la conectividad.

Un plan de migración puede incluir una copia inicial mientras la aplicación continúa operando, nuevas transferencias de cambios y una ventana final en que se detienen escrituras, se copia el delta pendiente y se cambia el acceso. La frecuencia y el procedimiento dependen de la consistencia que necesites.

No declares finalizada la migración solo porque la tarea diga que terminó. Comprueba datos y metadatos relevantes, permisos de la aplicación y comportamiento sobre el destino. Un archivo copiado sin sus condiciones de acceso necesarias puede existir y seguir siendo inutilizable para el servicio.

**Ejemplo de orden de magnitud:** 1 TB decimal sobre 100 Mbit/s requiere unas 22 horas de transferencia ideal continua. Es dividir 8 billones de bits entre 100 millones de bits por segundo. En una red real añade overhead, contención, variación y el coste de recorrer muchos archivos. Esta cuenta descarta planes físicamente incompatibles con la ventana, pero no sustituye una medición.

## Storage Gateway: continuidad de una interfaz local

**S3 File Gateway** expone archivos mediante NFS o SMB y los almacena como objetos en S3, con caché local. Es una arquitectura híbrida con una capa de traducción y sus propias reglas, no una prueba de que cualquier endpoint S3 pueda montarse directamente como un NAS equivalente.

Una aplicación local puede escribir por el gateway y beneficiarse de acceso a datos frecuentes en caché. Hay que dimensionar esa caché y comprender cuándo se suben los cambios a S3. Si otro productor modifica objetos directamente, revisa la actualización de la vista del gateway. No presupongas coherencia instantánea entre cualquier combinación de escritores y cachés.

**Volume Gateway** presenta volúmenes iSCSI. En **cached volumes**, el conjunto principal se conserva en nube y una parte activa permanece en caché local. En **stored volumes**, el conjunto de datos se conserva localmente y se respaldan puntos en nube. La elección depende de qué acceso local necesitas y de cuánto almacenamiento mantendrás allí.

**Tape Gateway** permite usar una infraestructura de cintas virtuales con software de backup compatible. Encaja si el requisito es conservar ese modelo de integración y retirar la gestión de cintas físicas, no simplemente porque cualquier archivo antiguo se llame backup.

## Transfer Family: conservar el protocolo del interlocutor

Un proveedor ya envía ficheros mediante SFTP y no quieres mantener una máquina de servidor SFTP. Transfer Family ofrece ese tipo de servicio gestionado hacia destinos compatibles como S3 o EFS.

El protocolo de intercambio es la razón para estudiarlo. Todavía debes definir quién se autentica, qué rutas puede utilizar, qué rol accede al almacenamiento y qué procesamiento sigue a la recepción. No es lo mismo que una migración masiva del NAS ni que un montaje NFS usado constantemente por una aplicación.

## Transferencia física y materiales de examen

El programa SAA-C03 incluye **AWS Snow Family**. Debes reconocer la idea: transportar datos mediante dispositivos físicos cuando el volumen y la conectividad hacen inadecuada la transferencia por red, y en ciertos casos procesar datos en el borde.

Para un diseño actual hay una condición relevante: AWS restringió Snowball Edge a clientes existentes desde el **7 de noviembre de 2025**. No conviertas una respuesta de un material antiguo en un plan de contratación para una cuenta nueva. La documentación de disponibilidad orienta a alternativas como DataSync para transferencia en línea, Data Transfer Terminal o soluciones de partners según el caso. Reconocer un patrón de examen y confirmar que puedes contratar una opción son tareas distintas.

## AWS Backup: proteger un conjunto, no solo lanzar copias

Un **backup plan** describe aspectos como programación y retención; la selección de recursos determina qué protege. Los **backup vaults** organizan y controlan puntos de recuperación. Las opciones de copia entre cuentas o regiones, almacenamiento e inmutabilidad dependen del recurso y configuración compatibles.

Ejemplo: una aplicación usa EBS y EFS. Un plan central puede ayudarte a organizar su protección, pero debes comprobar que ambos recursos están seleccionados y que las modalidades satisfacen sus requisitos. Si las copias están cifradas, la identidad de recuperación necesita utilizar las claves necesarias.

Una prueba completa termina con la aplicación leyendo datos válidos. Mide cuánto tardas en detectar, restaurar, configurar dependencias y reanudar servicio. Un trabajo de backup exitoso es evidencia de la copia; una restauración ensayada es evidencia adicional sobre el procedimiento. La periodicidad y conservación de puntos condicionan el RPO; el trabajo para ponerlos en servicio condiciona el RTO.

## Un caso que reúne el bloque

Una empresa quiere migrar un servidor Linux que comparte NFS, guardar informes descargables y conservar una copia recuperable de datos importantes.

Primero separa interfaces: la aplicación NFS puede necesitar EFS; los informes consumidos por clave y descargados por HTTP pueden encajar en S3. DataSync puede mover datos hacia ubicaciones compatibles. El acceso a informes se diseña con roles y, cuando proceda, enlaces temporales o una distribución con origen privado.

Después separa fallos: usa versionado o puntos recuperables para errores lógicos, la protección multizona adecuada para fallos de AZ y una estrategia regional si se exige. Elige clases por el tiempo de acceso, no solo por antigüedad. Termina con políticas, claves y una prueba de recuperación.

No hay una regla que diga “todo archivo a S3” o “todo compartido a EFS”. El diseño sale de las operaciones que necesita la aplicación y de los fallos que debe cubrir.

## Comprueba que lo puedes explicar

**A company wants a one-time migration of its NAS data. Another wants its local application to keep using file protocols with cloud-backed storage and caching. Would you choose the same service for both without further analysis?**

<details class="quiz-answer" lang="es">
<summary>Ver el razonamiento</summary>
<p>No. Para la copia evalúa DataSync con un destino compatible y un plan de corte. Para continuidad híbrida evalúa el gateway adecuado y sus reglas de caché y actualización. Si la aplicación va a ejecutarse en AWS con NFS compartido, EFS puede ser el destino, pero el movimiento de datos y el servicio de acceso siguen siendo decisiones distintas.</p>
</details>

## Fuentes

Revisadas el **30 de noviembre de 2026**.

- [DataSync y ubicaciones compatibles](https://docs.aws.amazon.com/datasync/latest/userguide/what-is-datasync.html)
- [S3 File Gateway](https://docs.aws.amazon.com/filegateway/latest/files3/what-is-file-s3.html), [Volume Gateway](https://docs.aws.amazon.com/storagegateway/latest/vgw/WhatIsStorageGateway.html) y [Tape Gateway](https://docs.aws.amazon.com/storagegateway/latest/tgw/WhatIsStorageGateway.html)
- [AWS Transfer Family](https://docs.aws.amazon.com/transfer/latest/userguide/what-is-aws-transfer-family.html)
- [AWS Backup](https://docs.aws.amazon.com/aws-backup/latest/devguide/whatisbackup.html)
- [Servicios incluidos en SAA-C03](https://docs.aws.amazon.com/aws-certification/latest/solutions-architect-associate-03/saa-03-in-scope-services.html) y [cambio de disponibilidad de Snowball Edge](https://docs.aws.amazon.com/snowball/latest/developer-guide/doc-history.html)

[Índice del bloque](index.md) · [Anterior](06-ebs-efs-y-fsx.md) · [Volver al índice de estudio](../README.md)
