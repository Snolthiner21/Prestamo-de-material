import nodemailer from 'nodemailer';
import { logger } from '../utils/logger.js';

// Email configuration from environment variables
const EMAIL_CONFIG = {
    host: process.env.EMAIL_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.EMAIL_PORT || '587'),
    secure: process.env.EMAIL_SECURE === 'true', // true for 465, false for other ports
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASSWORD,
    },
};

// Create reusable transporter
const transporter = nodemailer.createTransport(EMAIL_CONFIG);

// Verify transporter configuration
transporter.verify((error, success) => {
    if (error) {
        logger.error('Email transporter verification failed:', error);
    } else {
        logger.info('Email server is ready to send messages');
    }
});

/**
 * Email template for expired material alert
 */
const getAlertEmailTemplate = (alertData: {
    folio: string;
    nombreAlumno: string;
    matricula?: string;
    material: string;
    cantidad: number;
    fechaCreacion: string;
    fechaExpiracion: string;
    diasVencido: number;
}) => {
    return `
<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Alerta de Material Vencido</title>
    <style>
        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            line-height: 1.6;
            color: #333;
            max-width: 600px;
            margin: 0 auto;
            padding: 20px;
            background-color: #f4f4f4;
        }
        .container {
            background-color: #ffffff;
            border-radius: 10px;
            padding: 30px;
            box-shadow: 0 2px 10px rgba(0,0,0,0.1);
        }
        .header {
            background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);
            color: white;
            padding: 20px;
            border-radius: 8px 8px 0 0;
            margin: -30px -30px 20px -30px;
        }
        .header h1 {
            margin: 0;
            font-size: 24px;
        }
        .alert-icon {
            font-size: 48px;
            text-align: center;
            margin: 20px 0;
        }
        .info-box {
            background-color: #fef2f2;
            border-left: 4px solid #ef4444;
            padding: 15px;
            margin: 20px 0;
            border-radius: 4px;
        }
        .info-row {
            display: flex;
            justify-content: space-between;
            padding: 10px 0;
            border-bottom: 1px solid #fee2e2;
        }
        .info-row:last-child {
            border-bottom: none;
        }
        .label {
            font-weight: bold;
            color: #991b1b;
        }
        .value {
            color: #333;
        }
        .warning {
            background-color: #fef3c7;
            border: 1px solid #f59e0b;
            padding: 15px;
            border-radius: 4px;
            margin: 20px 0;
            text-align: center;
        }
        .footer {
            margin-top: 30px;
            padding-top: 20px;
            border-top: 1px solid #e5e7eb;
            text-align: center;
            color: #6b7280;
            font-size: 12px;
        }
        .days-overdue {
            background-color: #dc2626;
            color: white;
            padding: 10px 20px;
            border-radius: 20px;
            display: inline-block;
            font-weight: bold;
            font-size: 18px;
            margin: 10px 0;
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>⚠️ Alerta de Material Vencido</h1>
        </div>
        
        <div class="alert-icon">
            🔔
        </div>
        
        <p>Se ha detectado un material que no ha sido devuelto en el plazo establecido.</p>
        
        <div class="info-box">
            <div class="info-row">
                <span class="label">Folio:</span>
                <span class="value">${alertData.folio}</span>
            </div>
            <div class="info-row">
                <span class="label">Alumno:</span>
                <span class="value">${alertData.nombreAlumno}</span>
            </div>
            ${alertData.matricula ? `
            <div class="info-row">
                <span class="label">Matrícula:</span>
                <span class="value">${alertData.matricula}</span>
            </div>
            ` : ''}
            <div class="info-row">
                <span class="label">Material:</span>
                <span class="value">${alertData.material}</span>
            </div>
            <div class="info-row">
                <span class="label">Cantidad:</span>
                <span class="value">${alertData.cantidad}</span>
            </div>
            <div class="info-row">
                <span class="label">Fecha de Préstamo:</span>
                <span class="value">${new Date(alertData.fechaCreacion).toLocaleDateString('es-MX')}</span>
            </div>
            <div class="info-row">
                <span class="label">Fecha de Vencimiento:</span>
                <span class="value">${new Date(alertData.fechaExpiracion).toLocaleDateString('es-MX')}</span>
            </div>
        </div>
        
        <div class="warning">
            <p style="margin: 0; font-size: 16px;">
                <strong>Días de retraso:</strong>
            </p>
            <div class="days-overdue">
                ${alertData.diasVencido} ${alertData.diasVencido === 1 ? 'día' : 'días'}
            </div>
        </div>
        
        <p style="margin-top: 20px;">
            Por favor, contacte al alumno para solicitar la devolución del material lo antes posible.
        </p>
        
        <div class="footer">
            <p>Este es un mensaje automático del Sistema de Gestión de Materiales</p>
            <p>Por favor, no responda a este correo</p>
        </div>
    </div>
</body>
</html>
    `;
};

/**
 * Send email alert for expired material
 */
export const sendAlertEmail = async (
    to: string | string[],
    alertData: {
        folio: string;
        nombreAlumno: string;
        matricula?: string;
        material: string;
        cantidad: number;
        fechaCreacion: string;
        fechaExpiracion: string;
        diasVencido: number;
    }
) => {
    try {
        const mailOptions = {
            from: process.env.EMAIL_FROM || process.env.EMAIL_USER,
            to: Array.isArray(to) ? to.join(', ') : to,
            subject: `⚠️ Alerta: Material Vencido - Folio ${alertData.folio}`,
            html: getAlertEmailTemplate(alertData),
        };

        const info = await transporter.sendMail(mailOptions);
        logger.info(`Email sent successfully: ${info.messageId}`);
        return { success: true, messageId: info.messageId };
    } catch (error) {
        logger.error('Error sending email:', error);
        throw error;
    }
};

/**
 * Send multiple alert emails
 */
export const sendBulkAlertEmails = async (
    to: string | string[],
    alerts: Array<{
        folio: string;
        nombreAlumno: string;
        matricula?: string;
        material: string;
        cantidad: number;
        fechaCreacion: string;
        fechaExpiracion: string;
        diasVencido: number;
    }>
) => {
    const results = [];

    for (const alert of alerts) {
        try {
            const result = await sendAlertEmail(to, alert);
            results.push({ success: true, folio: alert.folio, ...result });
        } catch (error) {
            logger.error(`Failed to send email for folio ${alert.folio}:`, error);
            results.push({ success: false, folio: alert.folio, error });
        }
    }

    return results;
};

/**
 * Test email configuration
 */
export const testEmailConfiguration = async (testEmail: string) => {
    try {
        const testData = {
            folio: 'TEST-001',
            nombreAlumno: 'Usuario de Prueba',
            matricula: 'TEST123',
            material: 'Material de Prueba',
            cantidad: 1,
            fechaCreacion: new Date().toISOString(),
            fechaExpiracion: new Date(Date.now() - 86400000).toISOString(), // Yesterday
            diasVencido: 1,
        };

        await sendAlertEmail(testEmail, testData);
        return { success: true, message: 'Test email sent successfully' };
    } catch (error) {
        logger.error('Test email failed:', error);
        return { success: false, error };
    }
};
