import nodemailer from 'nodemailer';
import fs from 'fs';
import path from 'path';

// Utilidad local de log
function writeEmailLog(message: string) {
    try {
        const logPath = path.join(__dirname, '../../../debug.log');
        const timestamp = new Date().toISOString();
        fs.appendFileSync(logPath, `[${timestamp}] ${message}\n`);
    } catch (e) {
        console.error('Error writing email log:', e);
    }
}

// Clientes perezosos para evitar condiciones de carrera de inicialización
let resendInstance: any = null;
let smtpTransporter: any = null;

const getResendClient = () => {
    if (!resendInstance) {
        const apiKey = process.env.RESEND_API_KEY;
        if (!apiKey) throw new Error('Missing RESEND_API_KEY in environment variables');
        const { Resend } = require('resend');
        resendInstance = new Resend(apiKey);
    }
    return resendInstance;
};

const getSmtpTransporter = () => {
    if (!smtpTransporter) {
        const user = process.env.SMTP_USER;
        const pass = process.env.SMTP_PASS;
        const host = process.env.SMTP_HOST;
        if (!user || !pass) {
            throw new Error('Missing SMTP_USER or SMTP_PASS in environment variables');
        }
        if (host) {
            const port = parseInt(process.env.SMTP_PORT || '465', 10);
            const secure = process.env.SMTP_SECURE !== undefined
                ? process.env.SMTP_SECURE === 'true'
                : port === 465;
            smtpTransporter = nodemailer.createTransport({
                host,
                port,
                secure,
                auth: { user, pass }
            });
        } else {
            smtpTransporter = nodemailer.createTransport({
                service: 'gmail',
                auth: { user, pass }
            });
        }
    }
    return smtpTransporter;
};

export const sendNotificationEmail = async (
    to: string, 
    subject: string, 
    htmlContent: string,
    rawTitle?: string,
    rawMessage?: string,
    agencyName?: string,
    linkPortal?: string
) => {
    try {
        // Opción A: SMTP propio / cPanel (Prioridad 1 cuando está configurado SMTP_HOST)
        if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
            writeEmailLog(`[email.service] Enviando vía SMTP (${process.env.SMTP_HOST}) a: ${to}, asunto: "${subject}"`);
            const transporter = getSmtpTransporter();
            const fromEmail = process.env.SMTP_FROM || process.env.SMTP_USER;
            const info = await transporter.sendMail({
                from: `"Helpdesk Portal" <${fromEmail}>`,
                to: to,
                subject: subject,
                html: htmlContent
            });
            writeEmailLog(`[email.service] ✅ Email enviado exitosamente (SMTP cPanel). Message ID: ${info.messageId}`);
            return { success: true, id: info.messageId };
        }

        // Opción B: EmailJS (Respaldo si no hay SMTP_HOST)
        if (process.env.EMAILJS_PUBLIC_KEY) {
            writeEmailLog(`[email.service] Enviando vía EmailJS a: ${to}, asunto: "${subject}"`);
            
            const serviceId = process.env.EMAILJS_SERVICE_ID || 'default_service';
            const templateId = process.env.EMAILJS_TEMPLATE_ID;
            const publicKey = process.env.EMAILJS_PUBLIC_KEY;
            const privateKey = process.env.EMAILJS_PRIVATE_KEY; // Opcional (Access Token de EmailJS)

            if (!templateId) {
                throw new Error('Missing EMAILJS_TEMPLATE_ID in environment variables');
            }

            const payload: any = {
                service_id: serviceId,
                template_id: templateId,
                user_id: publicKey,
                template_params: {
                    to_email: to,
                    subject: subject,
                    title: rawTitle || subject,
                    message: rawMessage || htmlContent,
                    agency_name: agencyName || '',
                    link_portal: linkPortal || ''
                }
            };

            // Si se configuró la clave privada/access token de EmailJS, la adjuntamos
            if (privateKey) {
                payload.accessToken = privateKey;
            }

            const response = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(payload)
            });

            if (!response.ok) {
                const responseText = await response.text();
                throw new Error(`EmailJS API error: ${response.status} - ${responseText}`);
            }

            writeEmailLog(`[email.service] ✅ Email enviado exitosamente (EmailJS).`);
            return { success: true };
        }

        // Opción B: Gmail SMTP (Ideal si no se quiere configurar o usar dominio propio todavía)
        if (process.env.SMTP_USER && process.env.SMTP_PASS) {
            writeEmailLog(`[email.service] Enviando vía Gmail SMTP a: ${to}, asunto: "${subject}"`);
            const transporter = getSmtpTransporter();
            const info = await transporter.sendMail({
                from: `"Helpdesk Portal" <${process.env.SMTP_USER}>`,
                to: to,
                subject: subject,
                html: htmlContent
            });
            writeEmailLog(`[email.service] ✅ Email enviado exitosamente (SMTP). Message ID: ${info.messageId}`);
            return { success: true, id: info.messageId };
        }

        // Opción C: Resend (Requiere dominio verificado para enviar a terceros)
        if (process.env.RESEND_API_KEY) {
            writeEmailLog(`[email.service] Enviando vía Resend a: ${to}, asunto: "${subject}"`);
            const senderEmail = process.env.SENDER_EMAIL || 'onboarding@resend.dev';
            const targetEmail = process.env.RESEND_FORCE_TO_EMAIL || to;
            
            if (targetEmail.toLowerCase() !== to.toLowerCase()) {
                writeEmailLog(`[email.service] Redireccionando email de ${to} a ${targetEmail} por estar en modo sandbox.`);
            }

            const client = getResendClient();
            const data = await client.emails.send({
                from: `Helpdesk Portal <${senderEmail}>`,
                to: [targetEmail],
                subject: subject,
                html: htmlContent,
            });

            if (data.error) {
                throw new Error(data.error.message);
            }

            writeEmailLog(`[email.service] ✅ Email enviado exitosamente (Resend). ID: ${data.data?.id}`);
            return { success: true, id: data.data?.id };
        }

        throw new Error('No email sending method configured (EmailJS, SMTP or Resend variables are missing)');
    } catch (error: any) {
        writeEmailLog(`[email.service] ❌ Error enviando email: ${error.message}`);
        console.error('Error enviando email:', error);
        return { success: false, error: error.message };
    }
};

export const sendCredentialsEmail = async (
    to: string,
    agencyName: string,
    subdomain: string,
    adminEmail: string,
    adminPass: string,
    linkPortal: string
) => {
    try {
        // SMTP propio / cPanel (Prioridad 1 cuando está configurado SMTP_HOST)
        if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
            const transporter = getSmtpTransporter();
            const fromEmail = process.env.SMTP_FROM || process.env.SMTP_USER;
            await transporter.sendMail({
                from: `"Helpdesk Portal" <${fromEmail}>`,
                to: to,
                subject: `Accesos para tu portal de soporte - ${agencyName}`,
                html: `
                    <div style="font-family: Arial, sans-serif; padding: 20px; color: #333;">
                        <h2 style="color: #2563eb;">¡Bienvenido a Helpdesk Portal!</h2>
                        <p>Se ha configurado tu acceso como Administrador para la agencia <strong>${agencyName}</strong>.</p>
                        <p><strong>Detalles de tu cuenta:</strong></p>
                        <table style="border-collapse: collapse; width: 100%; max-width: 400px; margin-bottom: 20px;">
                            <tr style="border-bottom: 1px solid #ddd;"><td style="padding: 8px 0; font-weight: bold;">Portal:</td><td style="padding: 8px 0;"><a href="${linkPortal}">${linkPortal}</a></td></tr>
                            <tr style="border-bottom: 1px solid #ddd;"><td style="padding: 8px 0; font-weight: bold;">Email:</td><td style="padding: 8px 0;">${adminEmail}</td></tr>
                            <tr style="border-bottom: 1px solid #ddd;"><td style="padding: 8px 0; font-weight: bold;">Contraseña:</td><td style="padding: 8px 0; font-family: monospace; font-size: 14px;">${adminPass}</td></tr>
                        </table>
                        <p>Por seguridad, te recomendamos cambiar tu contraseña al ingresar al portal.</p>
                    </div>
                `
            });
            return { success: true };
        }

        if (process.env.EMAILJS_PUBLIC_KEY) {
            const serviceId = process.env.EMAILJS_SERVICE_ID || 'default_service';
            const templateId = process.env.EMAILJS_CREDS_TEMPLATE_ID || process.env.EMAILJS_TEMPLATE_ID;
            const publicKey = process.env.EMAILJS_PUBLIC_KEY;
            const privateKey = process.env.EMAILJS_PRIVATE_KEY;

            if (!templateId) {
                throw new Error('Missing template ID in environment variables');
            }

            const payload: any = {
                service_id: serviceId,
                template_id: templateId,
                user_id: publicKey,
                template_params: {
                    to_email: to,
                    agency_name: agencyName,
                    subdomain: subdomain,
                    admin_email: adminEmail,
                    admin_password: adminPass,
                    link_portal: linkPortal
                }
            };

            if (privateKey) {
                payload.accessToken = privateKey;
            }

            const response = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(payload)
            });

            if (!response.ok) {
                const responseText = await response.text();
                throw new Error(`EmailJS API error: ${response.status} - ${responseText}`);
            }

            return { success: true };
        }
        
        // SMTP Fallback
        if (process.env.SMTP_USER && process.env.SMTP_PASS) {
            const transporter = getSmtpTransporter();
            await transporter.sendMail({
                from: `"Helpdesk Portal" <${process.env.SMTP_USER}>`,
                to: to,
                subject: `Accesos para tu portal de soporte - ${agencyName}`,
                html: `
                    <div style="font-family: Arial, sans-serif; padding: 20px; color: #333;">
                        <h2 style="color: #2563eb;">¡Bienvenido a Helpdesk Portal!</h2>
                        <p>Se ha configurado tu acceso como Administrador para la agencia <strong>${agencyName}</strong>.</p>
                        <p><strong>Detalles de tu cuenta:</strong></p>
                        <table style="border-collapse: collapse; width: 100%; max-width: 400px; margin-bottom: 20px;">
                            <tr style="border-bottom: 1px solid #ddd;"><td style="padding: 8px 0; font-weight: bold;">Portal:</td><td style="padding: 8px 0;"><a href="${linkPortal}">${linkPortal}</a></td></tr>
                            <tr style="border-bottom: 1px solid #ddd;"><td style="padding: 8px 0; font-weight: bold;">Email:</td><td style="padding: 8px 0;">${adminEmail}</td></tr>
                            <tr style="border-bottom: 1px solid #ddd;"><td style="padding: 8px 0; font-weight: bold;">Contraseña:</td><td style="padding: 8px 0; font-family: monospace; font-size: 14px;">${adminPass}</td></tr>
                        </table>
                        <p>Por seguridad, te recomendamos cambiar tu contraseña al ingresar al portal.</p>
                    </div>
                `
            });
            return { success: true };
        }

        throw new Error('No email provider configured (missing EMAILJS_PUBLIC_KEY or SMTP credentials)');
    } catch (error: any) {
        console.error('Error enviando email de credenciales:', error);
        throw error;
    }
};
