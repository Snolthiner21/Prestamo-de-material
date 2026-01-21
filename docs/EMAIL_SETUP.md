# Configuración de Email con Nodemailer

## Guía de Configuración

### 1. Configurar Gmail para Nodemailer

#### Opción A: Usar App Password (Recomendado)

1. Ve a tu cuenta de Google: https://myaccount.google.com/
2. Selecciona "Seguridad"
3. En "Cómo inicias sesión en Google", selecciona "Verificación en dos pasos"
4. Activa la verificación en dos pasos si no está activada
5. Vuelve a "Seguridad" y busca "Contraseñas de aplicaciones"
6. Genera una nueva contraseña de aplicación:
   - Selecciona "Correo" como aplicación
   - Selecciona "Otro" como dispositivo
   - Nombra: "Sistema de Materiales"
7. Copia la contraseña generada (16 caracteres)

#### Opción B: Permitir aplicaciones menos seguras (No recomendado)

1. Ve a https://myaccount.google.com/lesssecureapps
2. Activa "Permitir aplicaciones menos seguras"

### 2. Configurar Variables de Entorno

Edita tu archivo `.env` y agrega:

```env
# Email Configuration
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_SECURE=false
EMAIL_USER=tu-email@gmail.com
EMAIL_PASSWORD=tu-app-password-de-16-caracteres
EMAIL_FROM=Sistema de Materiales <tu-email@gmail.com>

# Admin email para recibir alertas
ADMIN_EMAIL=admin@example.com
```

### 3. Probar Configuración

Puedes probar la configuración de email usando el endpoint:

```bash
POST /api/alertas/test-email
Content-Type: application/json

{
  "testEmail": "tu-email@example.com"
}
```

### 4. Uso Automático

El sistema enviará emails automáticamente cuando:
- Se ejecute `/api/alertas/check-expired`
- Se detecten materiales vencidos
- Haya un `ADMIN_EMAIL` configurado en `.env`

## Otros Proveedores de Email

### Outlook/Hotmail

```env
EMAIL_HOST=smtp-mail.outlook.com
EMAIL_PORT=587
EMAIL_SECURE=false
EMAIL_USER=tu-email@outlook.com
EMAIL_PASSWORD=tu-contraseña
```

### Yahoo

```env
EMAIL_HOST=smtp.mail.yahoo.com
EMAIL_PORT=587
EMAIL_SECURE=false
EMAIL_USER=tu-email@yahoo.com
EMAIL_PASSWORD=tu-app-password
```

### SendGrid

```env
EMAIL_HOST=smtp.sendgrid.net
EMAIL_PORT=587
EMAIL_SECURE=false
EMAIL_USER=apikey
EMAIL_PASSWORD=tu-sendgrid-api-key
```

## Troubleshooting

### Error: "Invalid login"
- Verifica que EMAIL_USER y EMAIL_PASSWORD sean correctos
- Si usas Gmail, asegúrate de usar App Password
- Verifica que la verificación en dos pasos esté activada

### Error: "Connection timeout"
- Verifica tu conexión a internet
- Verifica que el puerto 587 no esté bloqueado por firewall
- Intenta con EMAIL_PORT=465 y EMAIL_SECURE=true

### Error: "Self signed certificate"
- Agrega a tu configuración:
```typescript
tls: {
    rejectUnauthorized: false
}
```

## Formato del Email

El email incluye:
- ⚠️ Alerta visual
- Información del folio
- Datos del alumno
- Material prestado
- Fechas (préstamo y vencimiento)
- Días de retraso
- Diseño responsive HTML

## Seguridad

> ⚠️ **IMPORTANTE**
> - Nunca commitees el archivo `.env` con credenciales reales
> - Usa App Passwords en lugar de contraseñas regulares
> - Mantén las credenciales seguras
> - Considera usar variables de entorno del sistema en producción
