import bcrypt from 'bcryptjs';
import { db } from '../src/db/connection.js';
import { usuarios } from '../src/db/schema.js';
import { eq } from 'drizzle-orm';

async function createAdmin() {
    try {
        const adminLogin = 'admin';
        const adminPassword = 'hola123';
        const adminEmail = 'admin@gmail.com';
        const adminName = 'Administrador';

        // Check if admin already exists
        const existingAdmin = await db
            .select()
            .from(usuarios)
            .where(eq(usuarios.txt_login, adminLogin))
            .limit(1);

        if (existingAdmin.length > 0) {
            console.log('❌ Admin user already exists. Deleting...');
            await db.delete(usuarios).where(eq(usuarios.txt_login, adminLogin));
            console.log('✅ Old admin user deleted.');
        }

        // Hash password
        console.log('🔐 Hashing password...');
        const hashedPassword = await bcrypt.hash(adminPassword, 10);

        // Create admin user
        console.log('👤 Creating admin user...');
        const [newAdmin] = await db
            .insert(usuarios)
            .values({
                txt_login: adminLogin,
                txt_tipo_usuario: 'admin',
                txt_password: hashedPassword,
                txt_correo: adminEmail,
                txt_nombre: adminName,
                txt_matricula: null,
                int_semestre: null,
                txt_grupo: null,
                txt_turno: null,
                bit_activo: true,
            })
            .returning();

        console.log('✅ Admin user created successfully!');
        console.log('📋 Details:');
        console.log(`   Login: ${adminLogin}`);
        console.log(`   Password: ${adminPassword}`);
        console.log(`   Email: ${adminEmail}`);
        console.log(`   Name: ${adminName}`);
        console.log(`   Type: admin`);
        console.log(`   ID: ${newAdmin.id}`);
        console.log('\n🎉 You can now login with these credentials!');

        process.exit(0);
    } catch (error) {
        console.error('❌ Error creating admin user:', error);
        process.exit(1);
    }
}

createAdmin();
