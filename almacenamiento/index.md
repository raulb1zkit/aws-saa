---
title: "S3 y almacenamiento"
study_block: almacenamiento
permalink: /almacenamiento/
---

# S3 y almacenamiento

Este bloque profundiza en **cómo guardar, compartir, proteger y recuperar datos**. Después de Fundamentos, ya puedes situar cuentas, regiones, roles y fallos. Ahora usarás esa base para elegir servicios y configuraciones de almacenamiento por requisitos concretos.

El texto está en español y conserva los términos habituales en inglés. Cada lectura combina explicación, un caso razonado y comprobaciones breves en inglés con razonamiento desplegable en español. Puedes seguirlas sin desplegar recursos ni usar una cuenta AWS.

## Lecturas en orden

Los tiempos son orientativos para una lectura con pausas y comprobaciones, no un horario obligatorio. Puedes dividir una lectura o combinar varias según lo que te resulte nuevo.

| Lectura | Tiempo orientativo | Qué podrás justificar |
| --- | --- | --- |
| [01. Objetos y consistencia](01-s3-objetos-y-consistencia.md) | 20–25 min | Cuándo usar S3 y qué garantizan sus escrituras, lecturas y listados. |
| [02. Acceso y cifrado](02-s3-acceso-y-cifrado.md) | 25–30 min | Políticas por prefijo, listado frente a lectura, KMS y enlaces temporales. |
| [03. Versiones y protección](03-s3-versiones-y-proteccion.md) | 25–30 min | Qué cubren versionado, replicación, Object Lock y copias recuperables. |
| [04. Clases y ciclo de vida](04-s3-clases-y-ciclo-de-vida.md) | 25–30 min | Elegir por espera tolerable, frecuencia, redundancia y coste total. |
| [05. Rendimiento y entrega](05-s3-rendimiento-y-entrega.md) | 20–25 min | Multipart, caché, aceleración y procesamiento de eventos con reintentos. |
| [06. EBS, EFS y FSx](06-ebs-efs-y-fsx.md) | 30–35 min | Bloques, NFS, SMB, almacenamiento temporal y recuperación de volúmenes. |
| [07. Híbrido, migración y backups](07-hibrido-migracion-y-backups.md) | 25–30 min | Diferenciar copiar datos, mantener acceso híbrido y organizar su recuperación. |

**[Empezar por la lectura 01](01-s3-objetos-y-consistencia.md).** Los enlaces al final de cada lectura permiten continuar sin volver al menú.

## Cómo estudiarlo

En la primera pasada, identifica para cada servicio su **interfaz**, **ubicación y dominio de fallo**, **modelo de permisos**, **rendimiento** y **unidad de coste**. Al terminar un caso, intenta cambiar una restricción: ¿seguirías eligiendo lo mismo si necesitas lectura inmediata, otra AZ o un montaje NFS sin modificar código?

Si te atascas en permisos, vuelve a la cadena principal → acción → recurso → contexto. Si te atascas en protección, nombra el fallo: pérdida de infraestructura, sobrescritura, borrado o acceso indebido. Ese paso evita mezclar soluciones que atienden problemas distintos.

Las comprobaciones de cada lectura sirven para razonar, no para obtener una nota de simulacro. Cuando termines el bloque, comparte qué has leído y las dudas; el siguiente paso de estudio será una verificación nueva de almacenamiento y el repaso de lo que falle.

## Al terminar deberías poder explicar

- Por qué una aplicación NFS y un cliente de API S3 no tienen el mismo contrato de acceso.
- Por qué ListBucket, GetObject y el acceso KMS se evalúan por separado.
- Cómo recuperar una versión anterior y qué cambia al añadir retención o replicación.
- Qué clase permite acceso inmediato y cuál requiere restauración previa.
- Qué mejora multipart, qué mejora CloudFront y qué puede mejorar Transfer Acceleration.
- Cómo recrear un volumen en otra AZ y qué necesitas para compartir archivos entre máquinas.
- Cuándo elegir DataSync, un gateway, Transfer Family o un plan de backup.

## Después de este bloque

El siguiente bloque previsto es **VPC y conectividad**. Tras él quedarán cómputo y distribución de tráfico, bases de datos, mensajería y resiliencia, y optimización de costes y repaso. No necesitas terminar hoy todas las lecturas: conviene que puedas justificar los ejemplos antes de sumar más nombres de servicios.

## Fuentes y alcance

Cada lectura enlaza documentación oficial revisada el **30 de noviembre de 2026**. Las clases, límites, disponibilidad y modalidades pueden evolucionar; los enlaces permiten contrastar un caso real. Las cifras de tiempos de lectura son estimaciones de estudio.

- [Servicios incluidos en SAA-C03](https://docs.aws.amazon.com/aws-certification/latest/solutions-architect-associate-03/saa-03-in-scope-services.html)
- [Guía de decisión de almacenamiento de AWS](https://docs.aws.amazon.com/decision-guides/latest/decision-guides/choosing-aws-storage-service.html)

[Índice general](../README.md) · [Repaso de Fundamentos](../fundamentos/repaso-verificacion.md)
