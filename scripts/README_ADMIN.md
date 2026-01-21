# Crear Usuario Administrador

## Problema
El usuario admin fue creado con contraseña en texto plano, pero el backend espera contraseñas hasheadas con bcrypt.

## Solución

### Opción 1: Usar el Script TypeScript (Recomendado)

```bash
# Desde la raíz del proyecto
npx tsx scripts/create-admin.ts
```

Este script:
- ✅ Elimina el admin existente (si existe)
- ✅ Hashea la contraseña correctamente con bcrypt
- ✅ Crea el nuevo usuario admin

**Credenciales:**
- Login: `admin`
- Password: `hola123`
- Email: `admin@gmail.com`

### Opción 2: SQL Manual

Si prefieres usar SQL directamente:

1. **Genera el hash de la contraseña:**
   ```bash
   node -e "const bcrypt = require('bcryptjs'); bcrypt.hash('hola123', 10).then(hash => console.log(hash));"
   ```

2. **Copia el hash generado**

3. **Ejecuta en pgAdmin:**
   ```sql
   DELETE FROM "Almacen_Prefectura".usuarios WHERE txt_login = 'admin';
   
   INSERT INTO "Almacen_Prefectura".usuarios (
       txt_login, txt_tipo_usuario, txt_password, txt_correo, txt_nombre, bit_activo
   ) VALUES (
       'admin', 'admin', 'TU_HASH_AQUI', 'admin@gmail.com', 'Administrador', true
   );
   ```

## Verificar

Después de crear el admin:

```sql
SELECT id, txt_login, txt_tipo_usuario, txt_nombre 
FROM "Almacen_Prefectura".usuarios 
WHERE txt_login = 'admin';
```

## Probar Login

1. Ve a la página de login
2. Usuario: `admin`
3. Contraseña: `hola123`
4. Deberías ser redirigido al dashboard

## Permisos del Admin

El usuario admin puede:
- ✅ Ver todos los materiales
- ✅ Crear nuevos materiales
- ✅ Editar materiales existentes
- ✅ Eliminar materiales
- ✅ Ver todos los registros
- ✅ Gestionar devoluciones
