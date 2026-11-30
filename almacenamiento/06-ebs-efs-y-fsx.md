---
title: "EBS EFS y FSx"
study_block: almacenamiento
study_order: 6
permalink: /almacenamiento/06-ebs-efs-y-fsx.html
---

# 06. Elegir entre bloques y sistemas de archivos

**Al terminar podrás** elegir EBS, instance store, EFS o una familia FSx por interfaz, durabilidad y rendimiento, y explicar cómo recuperar un disco en otra AZ. Tiempo orientativo: **30–35 minutos**.

## Elige la interfaz antes del producto

| Necesidad de la aplicación | Punto de partida | Qué revisar después |
| --- | --- | --- |
| Un disco de bloques para EC2. | **EBS**. | AZ, tipo de volumen, IOPS, throughput, cifrado y snapshots. |
| Espacio temporal local y recreable. | **Instance store** en instancias compatibles. | Qué eventos eliminan los datos y cómo reconstruirlos. |
| Archivos compartidos mediante NFS. | **EFS**. | Regional o One Zone, conectividad, permisos y rendimiento. |
| Compartición SMB e integración Windows/AD. | **FSx for Windows File Server**. | Disponibilidad, directorio y acceso a los shares. |
| Sistema de archivos paralelo para procesamiento intensivo. | **FSx for Lustre**. | Tipo de despliegue, persistencia e integración de datos. |
| Funciones y compatibilidad NetApp ONTAP o OpenZFS. | La familia **FSx** correspondiente. | Protocolos y funciones específicas que exige la aplicación. |

El nombre “FSx” no identifica una única interfaz ni un único diseño de disponibilidad. Del mismo modo, tener archivos dentro de un disco EBS no lo convierte automáticamente en un servicio NFS compartido.

## EBS: persistencia y rendimiento de un volumen

EBS proporciona almacenamiento en bloques conectado a EC2 en la misma AZ. Persiste con independencia de muchos cambios de la instancia, pero el comportamiento al terminarla depende, entre otras cosas, de **DeleteOnTermination**. No presupongas que todos los volúmenes se conservan ni que todos se eliminan.

Para rendimiento separa **capacidad**, **IOPS** y **throughput**. Una base con muchas operaciones pequeñas puede quedar limitada por IOPS; un trabajo de lectura secuencial de archivos grandes puede quedar limitado por bytes por segundo. La instancia y su conexión EBS también limitan el resultado.

**gp3** es una opción general de SSD que permite ajustar capacidad y rendimiento con los límites y relaciones del producto. **gp2** tiene un modelo de rendimiento ligado al tamaño y, según volumen y carga, a créditos de ráfaga. No compres más capacidad sin comprobar que realmente necesitas ese espacio.

**io2** corresponde a requisitos exigentes de I/O y latencia consistente. En HDD, **st1** apunta a throughput secuencial y **sc1** a datos fríos con acceso menos frecuente. Los HDD no son volúmenes de arranque. Elegir por “el más rápido” ignora coste y patrón de operaciones.

### Multi-Attach no sustituye EFS

EBS Multi-Attach permite conectar volúmenes compatibles de Provisioned IOPS a varias instancias **de la misma AZ**. La aplicación y el sistema de archivos deben gestionar de forma segura la concurrencia.

Conectar el mismo dispositivo de bloques desde dos máquinas no convierte un sistema de archivos convencional en uno distribuido seguro. Si el requisito es compartir archivos mediante NFS entre clientes, evalúa EFS en lugar de asumir que Multi-Attach resuelve ese contrato.

## Snapshots y recuperación

Un **snapshot EBS** representa un punto de los datos escritos al volumen. Los snapshots ordinarios son incrementales, pero cada punto disponible permite restaurar su estado sin que tengas que encadenar manualmente todas las copias anteriores.

Un snapshot no incluye automáticamente datos que siguen únicamente en la memoria o cachés de la aplicación. Para consistencia de aplicación puedes necesitar coordinación de escrituras y un procedimiento adecuado. Una copia de bloques y un backup lógico de una base de datos no tienen exactamente el mismo contrato.

Los snapshots regionales permiten crear volúmenes en otra AZ de esa región. Para recuperar en otra región, prepara la copia y el acceso allí; revisa también las claves de cifrado. Los snapshots se administran mediante las APIs correspondientes, no entrando en un bucket S3 que poseas.

Crear un volumen desde un snapshot no demuestra que la aplicación esté recuperada. Hay que conectarlo, validar sus datos y medir la disponibilidad. El proceso de inicialización de bloques puede afectar a las primeras lecturas; **Fast Snapshot Restore** es una opción a evaluar cuando el requisito lo justifica, con sus costes y alcance.

## Instance store: datos que puedes perder

Instance store utiliza discos locales del host en tipos de instancia compatibles. Es útil para caché, buffers o datos temporales que puedan reconstruirse. Los datos pueden sobrevivir a un reinicio de la instancia, pero no se deben tratar como persistencia frente a parada, terminación o pérdida del host.

Si el resultado de un procesamiento es importante, publica o conserva ese resultado en un almacenamiento duradero antes de depender de él. Si lo único que se pierde es una caché reconstruible, ese riesgo puede ser aceptable.

## EFS: compartir archivos con un modelo de acceso real

EFS ofrece NFS para clientes compatibles. Un sistema **Regional** conserva datos en varias AZ de la región; **One Zone** cambia ese dominio de fallo y debe elegirse cuando el riesgo y la protección adicional lo permitan.

Los **mount targets** aportan conectividad de red. Los **EFS Access Points** pueden definir una entrada para una aplicación, con directorio raíz e identidad POSIX específicos. No son el mismo recurso ni sirven para lo mismo. Los permisos del sistema de archivos, IAM cuando se usa y las reglas de red siguen importando. Para NFS, revisa el tráfico TCP 2049 entre los clientes y el mount target; poder llegar por red y poder usar un directorio son controles distintos.

Ejemplo: varios servidores Linux generan documentos sobre el mismo árbol de archivos. EFS puede satisfacer la interfaz compartida. Que puedan montar el sistema no demuestra que todos deban poder escribir en todos los directorios: diseña el acceso de cada aplicación.

## FSx: el requisito especializado decide

**FSx for Windows File Server** encaja en cargas SMB con necesidades Windows e integración Active Directory. No elijas EFS solo porque ambos guardan archivos si la aplicación exige ese contrato Windows.

**FSx for Lustre** apunta a cómputo intensivo y acceso paralelo a datos. Puede integrarse con repositorios S3. Distingue despliegues scratch para trabajo temporal y persistent para necesidades de persistencia: no atribuyas la misma protección a cualquier Lustre.

**FSx for NetApp ONTAP** conserva funciones de ese ecosistema, con opciones de protocolos y gestión de datos que pueden justificar una migración. **FSx for OpenZFS** aporta un sistema gestionado de ese tipo, acceso NFS y funciones como snapshots y clones. No hace falta sustituirlos mentalmente por “otro EFS”: identifica la función concreta que exige el caso.

## Comprueba que lo puedes explicar

**Two EC2 instances in different AZs need the same NFS filesystem. Would enabling EBS Multi-Attach satisfy the requirement?**

<details class="quiz-answer" lang="es">
<summary>Ver el razonamiento</summary>
<p>No. Multi-Attach es almacenamiento de bloques y está limitado a la misma AZ. EFS Regional puede proporcionar NFS compartido con almacenamiento multizona, siempre que configures conectividad y autorización. Después revisa sus requisitos de rendimiento y recuperación.</p>
</details>

## Fuentes

Revisadas el **30 de noviembre de 2026**.

- [Tipos EBS](https://docs.aws.amazon.com/ebs/latest/userguide/ebs-volume-types.html), [gp3 y gp2](https://docs.aws.amazon.com/ebs/latest/userguide/general-purpose.html) y [Multi-Attach](https://docs.aws.amazon.com/ebs/latest/userguide/ebs-volumes-multi.html)
- [Snapshots](https://docs.aws.amazon.com/ebs/latest/userguide/ebs-snapshots.html) y [consistencia al crearlos](https://docs.aws.amazon.com/ebs/latest/userguide/ebs-creating-snapshot.html)
- [Fast Snapshot Restore](https://docs.aws.amazon.com/ebs/latest/userguide/ebs-fast-snapshot-restore.html)
- [Instance store](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/InstanceStorage.html) y [persistencia de sus datos](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/instance-store-lifetime.html)
- [EFS Regional y One Zone](https://docs.aws.amazon.com/efs/latest/ug/whatisefs.html) y [Access Points](https://docs.aws.amazon.com/efs/latest/ug/efs-access-points.html) y [reglas de red](https://docs.aws.amazon.com/efs/latest/ug/network-access.html)
- [FSx Windows](https://docs.aws.amazon.com/fsx/latest/WindowsGuide/what-is.html), [Lustre](https://docs.aws.amazon.com/fsx/latest/LustreGuide/what-is.html), [ONTAP](https://docs.aws.amazon.com/fsx/latest/ONTAPGuide/what-is-fsx-ontap.html) y [OpenZFS](https://docs.aws.amazon.com/fsx/latest/OpenZFSGuide/what-is-fsx.html)

[Índice del bloque](index.md) · [Anterior](05-s3-rendimiento-y-entrega.md) · [Siguiente: híbrido migración y backups](07-hibrido-migracion-y-backups.md)
