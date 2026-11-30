---
title: "S3 acceso y cifrado"
study_block: almacenamiento
study_order: 2
permalink: /almacenamiento/02-s3-acceso-y-cifrado.html
---

# 02. Dar acceso a S3 sin abrir más de lo necesario

**Al terminar podrás** separar listado y lectura, interpretar una política por prefijo y decidir entre permisos de aplicación, enlaces temporales y cifrado con KMS. Tiempo orientativo: **25–30 minutos**.

## Sigue al principal hasta el recurso

Retoma la cadena de Fundamentos: **principal → acción → recurso → contexto**. La sesión de un rol puede leer un informe y, aun así, no poder listar todo el bucket ni borrar el objeto. Un fallo de autorización se investiga por la operación concreta que se intentó.

Las políticas de identidad se adjuntan a usuarios o roles; la **bucket policy** es una política del recurso. Para acceso entre cuentas no basta con mirar únicamente un lado: revisa los permisos del principal, la confianza o autorización en destino y las denegaciones aplicables. Un `Deny` explícito aplicable puede prevalecer sobre un `Allow`.

Los **S3 Access Points** proporcionan puntos de acceso con políticas adaptadas a aplicaciones o conjuntos de datos. No crean automáticamente una copia de los objetos. Son otra forma de organizar el acceso al mismo almacenamiento; revisa cómo colaboran con la política del bucket.

## Listar claves y descargar contenido

Una herramienta de inventario solo necesita enumerar claves bajo `reports/`. Esta política de identidad ilustrativa permite ese listado, pero no descargar objetos:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": "s3:ListBucket",
      "Resource": "arn:aws:s3:::example-study-reports",
      "Condition": {
        "StringLike": {
          "s3:prefix": ["reports/*"]
        }
      }
    }
  ]
}
```

La petición de listado debe llevar un prefijo que encaje, por ejemplo `reports/`. No se está otorgando un listado general sin prefijo. El nombre del bucket es ficticio y el ejemplo se analiza en papel, sin desplegarlo.

Si la aplicación también debe descargar los informes, se necesita otra autorización apropiada: **`s3:GetObject` sobre `arn:aws:s3:::example-study-reports/reports/*`**. Para recuperar una versión específica, reconoce `s3:GetObjectVersion`. No sustituyas el ARN del bucket por un patrón de objetos en ListBucket: la acción requiere el tipo de recurso correcto.

Esta distinción es mínimo privilegio aplicado: saber qué documentos existen y leer lo que contienen son facultades distintas.

## Propiedad y protección frente a acceso público

En la configuración actual por defecto de **Object Ownership**, `Bucket owner enforced` deshabilita ACL y el propietario del bucket controla los objetos mediante políticas. Para un diseño nuevo, evita introducir ACL solo porque un tutorial antiguo las utiliza.

**Block Public Access** añade controles que limitan la exposición pública. No concede permisos privados a tu aplicación. Si una configuración superior bloquea ese acceso, quitar una opción solo en el bucket no necesariamente lo habilita: pueden aplicarse controles más restrictivos de cuenta u organización.

No necesitas hacer público el bucket para conceder una lectura autenticada a un rol o permitir una descarga temporal autorizada. Mantener el origen privado y definir quién puede leer es un punto de partida útil para informes de clientes.

## Cifrar y autorizar resuelven preguntas distintas

Las cargas nuevas tienen una base de cifrado en reposo **SSE-S3**. Con **SSE-KMS** incorporas claves y controles KMS, con costes y límites de uso que también debes considerar. Si el requisito exige administrar la clave y auditar su uso, comprueba el tipo de clave y su política, no solo que aparezca la palabra “encrypted”.

Para leer un objeto SSE-KMS pueden hacer falta tanto el permiso S3 como el permiso KMS correspondiente. El plan de recuperación también necesita una clave utilizable y acceso del rol que restaurará. Cambiar el cifrado por defecto no reescribe por sí solo todos los objetos existentes con la nueva clave.

El cifrado en tránsito se cubre con TLS. Un diseño puede exigir HTTPS mediante una política adecuada. Cifrar el almacenamiento no evita que un principal con permisos excesivos descargue datos, ni cifra un tramo de red que hayas dejado en HTTP.

## Compartir temporalmente con presigned URLs

Una **presigned URL** firma una operación y recurso concretos durante un periodo. Puede servir para descargar un informe o permitir una carga autorizada sin entregar claves AWS al navegador.

El permiso procede de la identidad que firma. El enlace no puede conceder una operación que esa identidad no esté autorizada a realizar. Si se firma con una sesión temporal, su vigencia también queda limitada por esas credenciales; no basta con escribir una expiración muy lejana.

Trata el enlace como acceso utilizable por quien lo posea mientras sea válido. No identifica mágicamente al usuario de tu aplicación ni impide que lo comparta. Tu aplicación debe decidir a quién emitirlo y por cuánto tiempo.

**CORS** es otra capa: regula cómo un navegador permite acceder desde un origen web a otro. Habilitar CORS no concede GetObject ni anula IAM. Si una petición autorizada funciona fuera del navegador pero falla desde la web, revisa también esta configuración.

## Caso razonado y comprobación

Una web permite a cada cliente descargar su factura privada. El backend autentica al usuario, comprueba que la factura le pertenece y puede emitir un enlace temporal a esa clave. El rol del backend tiene acceso acotado y, si se usa SSE-KMS, acceso adecuado a la clave. El bucket no necesita convertirse en público.

**A role can list reports but GetObject returns AccessDenied for an SSE-KMS object. Which permission layers would you inspect?**

<details class="quiz-answer" lang="es">
<summary>Ver el razonamiento</summary>
<p>ListBucket no concede GetObject. Revisa la acción sobre el ARN del objeto, políticas y denegaciones aplicables y el acceso KMS para descifrar. Si la petición ya devuelve AccessDenied, hacer público el bucket o añadir una ruta de internet no es una solución al permiso específico que falta.</p>
</details>

## Fuentes

Revisadas el **30 de noviembre de 2026**.

- [Políticas, acciones y recursos de S3](https://docs.aws.amazon.com/AmazonS3/latest/userguide/access-policy-language-overview.html)
- [Object Ownership y ACL](https://docs.aws.amazon.com/AmazonS3/latest/userguide/acl-overview.html)
- [Block Public Access](https://docs.aws.amazon.com/AmazonS3/latest/userguide/access-control-block-public-access.html)
- [Access Points](https://docs.aws.amazon.com/AmazonS3/latest/userguide/using-access-points.html)
- [SSE-KMS y claves](https://docs.aws.amazon.com/AmazonS3/latest/userguide/UsingKMSEncryption.html) y [cifrado por defecto](https://docs.aws.amazon.com/AmazonS3/latest/userguide/default-bucket-encryption.html)
- [Presigned URLs](https://docs.aws.amazon.com/AmazonS3/latest/userguide/ShareObjectPreSignedURL.html) y [CORS](https://docs.aws.amazon.com/AmazonS3/latest/userguide/cors.html)

[Índice del bloque](index.md) · [Anterior](01-s3-objetos-y-consistencia.md) · [Siguiente: versiones y protección](03-s3-versiones-y-proteccion.md)
