---
permalink: /
---

# AWS Certified Solutions Architect – Associate

Preparación para el **SAA-C03 en inglés**, con el 18–24 de enero de 2027 como ventana provisional. El material está en español y conserva los términos que aparecen en el examen. El objetivo es poder elegir una arquitectura, justificarla y explicar qué riesgo, coste o trabajo operativo acepta esa elección.

## Continúa con S3 y almacenamiento

El siguiente bloque ya está disponible: **[S3 y almacenamiento](almacenamiento/index.md)**, con siete lecturas en español, términos técnicos en inglés, casos razonados y comprobaciones breves con explicación desplegable. Profundiza en objetos, permisos y cifrado, protección, clases, rendimiento, EBS/EFS/FSx y migración.

**[Empezar por S3 objetos y consistencia](almacenamiento/01-s3-objetos-y-consistencia.md).** El índice del bloque indica el orden y los tiempos orientativos. Puedes seguir las lecturas sin crear recursos AWS.

## Empieza por Fundamentos de AWS

[Verificación de Fundamentos A y B](fundamentos/verificacion.md): 28 preguntas nuevas para aplicar lo aprendido antes de pasar a S3 y almacenamiento. Haz los dos tests sin consultar soluciones y revisaremos tus respuestas y dudas.

[Tests de todos los Fundamentos](fundamentos/tests.md): un test por tema y un [repaso completo 1–7](fundamentos/test-01-07.md) de 39 preguntas. Preguntas y opciones en inglés, con soluciones desplegables en inglés y explicaciones en español dentro de cada pregunta. También se conserva el [test original 1–5](fundamentos/test-01-05.md).

Los tiempos son estimaciones de primera lectura y admiten pausas. Puedes leer los documentos desde el móvil o cualquier visor de Markdown. Las fuentes son para contrastar y ampliar, y los ejemplos incluyen el contexto necesario en el propio texto.

| Sesión | Lecturas | Qué podrás explicar al terminar |
| --- | --- | --- |
| 1 · 40–55 min | [01. Cómo funciona AWS](fundamentos/01-modelo-aws.md) y [02. Regiones, AZ y edge](fundamentos/02-infraestructura-global.md) | Qué cuenta, ubicación e identidad intervienen al crear un recurso y qué dominio de fallo cubre cada ubicación. |
| 2 · 50–65 min | [03. Responsabilidad compartida](fundamentos/03-responsabilidad-compartida.md) y [04. IAM y acceso](fundamentos/04-iam-y-acceso.md) | Quién protege cada capa y cómo dar a una persona, aplicación o pipeline el acceso que necesita. |
| 3 · 40–55 min | [05. Mapa de servicios](fundamentos/05-mapa-de-servicios.md) y [06. Razonamiento de arquitectura](fundamentos/06-criterios-de-arquitectura.md) | Qué familia resuelve cada problema y cómo comparar disponibilidad, recuperación, rendimiento y coste. |
| 4 · 25–35 min | [07. Facturación y prácticas seguras](fundamentos/07-costes-y-entornos.md) | Cómo determinar si una práctica cabe en tu plan y comprobar qué recursos se facturarían. |

Cuando empiece una sesión de estudio, indica los números o títulos que ya has leído y qué parte te resultó dudosa. A partir de eso haremos preguntas nuevas en inglés, una explicación breve, una práctica cuando ayude y un registro de resultados.

## Cómo continúa el temario

Después de fundamentos, la secuencia prevista es **S3 y almacenamiento**, **VPC y conectividad**, **cómputo y distribución de tráfico**, **bases de datos**, **mensajería y resiliencia** y **optimización de costes y repaso**. Los temas se cruzan entre dominios. Por ejemplo, S3 aparece en decisiones de seguridad, rendimiento y coste.

| Dominio oficial | Peso | Primeras lecturas relacionadas |
| --- | ---: | --- |
| Design Secure Architectures | 30 % | Responsabilidad compartida, IAM, límites de cuenta y red. |
| Design Resilient Architectures | 26 % | Regiones y AZ, redundancia, aislamiento y objetivos de recuperación. |
| Design High-Performing Architectures | 24 % | Selección de servicios, elasticidad, distribución, estado y colas. |
| Design Cost-Optimized Architectures | 20 % | Coste por uso, capacidad, transferencia, facturación y entornos de práctica. |

La fecha se decide con varios simulacros nuevos en inglés, cronometrados, y con revisión de errores por dominio. Un acierto por descarte con dudas se registra para volver sobre él.

## Fuentes

Consultadas el **24 de noviembre de 2026**.

- [Página oficial de AWS Certified Solutions Architect – Associate](https://aws.amazon.com/certification/certified-solutions-architect-associate/)
- [Guía oficial del SAA-C03](https://docs.aws.amazon.com/aws-certification/latest/solutions-architect-associate-03/solutions-architect-associate-03.html)
- [Servicios incluidos](https://docs.aws.amazon.com/aws-certification/latest/solutions-architect-associate-03/saa-03-in-scope-services.html) y [servicios excluidos](https://docs.aws.amazon.com/aws-certification/latest/solutions-architect-associate-03/saa-03-out-of-scope-services.html)
- [Historial de revisiones de la guía](https://docs.aws.amazon.com/aws-certification/latest/solutions-architect-associate-03/saa-03-revisions.html)
