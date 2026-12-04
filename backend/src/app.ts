import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import rateLimit from 'express-rate-limit';
import https from 'https';
import fs from 'fs';
import path from 'path';
import { testConnection, getConnection } from './config/database';
import authRoutes from './modules/auth/auth.routes';
import agenciasRoutes from './modules/agencias/agencias.routes';
import ticketsRoutes from './modules/tickets/tickets.routes';
import uploadRoutes from './modules/upload/upload.routes';
import areasRoutes from './modules/areas/areas.routes';
import notificacionesRoutes from './modules/notificaciones/notificaciones.routes';
import manualesRoutes from './modules/manuales/manuales.routes';

dotenv.config();

const app = express();
app.set('trust proxy', 1);
const PORT = parseInt(process.env.PORT || '4000', 10);
const PUBLIC_IP = process.env.PUBLIC_IP || '192.168.26.97';

// ============================================
// CONFIGURACIÓN CORS
// ============================================
app.use(cors({
    origin: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
    credentials: true,
    exposedHeaders: ['Content-Length', 'X-Requested-With'],
    preflightContinue: false,
    optionsSuccessStatus: 204
}));

app.use((req, res, next) => {
    const origin = req.headers.origin;
    if (origin) {
        res.header('Access-Control-Allow-Origin', origin);
    } else {
        res.header('Access-Control-Allow-Origin', '*');
    }
    res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Requested-With');
    res.header('Access-Control-Allow-Credentials', 'true');
    if (req.method === 'OPTIONS') {
        return res.sendStatus(200);
    }
    next();
});

app.use(helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" },
    crossOriginEmbedderPolicy: false,
    crossOriginOpenerPolicy: { policy: "unsafe-none" }
}));

// ============================================
// CONFIGURACIÓN DE RATE LIMIT (Límite de peticiones)
// ============================================
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutos
    limit: 1000, // Limita cada IP a un máximo de 1000 solicitudes por ventana
    standardHeaders: 'draft-7', // Retorna información de rate limit en cabeceras estándar
    legacyHeaders: false, // Deshabilita cabeceras antiguas X-RateLimit-*
    message: {
        success: false,
        error: 'Demasiadas solicitudes desde esta dirección IP. Por favor, intente de nuevo en 15 minutos.'
    }
});
app.use(limiter);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Sanitizar cualquier mensaje de error saliente para nunca exponer IPs internas ni errores técnicos de BD
const sanitizeBackendError = (msg: any): string => {
    if (typeof msg !== 'string' || !msg.trim()) {
        return 'Ocurrió un error al procesar la solicitud. Intenta nuevamente.';
    }
    const technicalPattern = /(\b\d{1,3}(?:\.\d{1,3}){3}(?::\d+)?\b|failed to connect|could not connect|\(sequence\)|:1433\b|econnrefused|etimedout|esocket|elogin|connectionerror|requesterror|mssql|tbl_|sql server)/i;
    if (technicalPattern.test(msg)) {
        return 'El servicio no está disponible temporalmente. Por favor, intenta nuevamente en unos momentos.';
    }
    return msg;
};

app.use((req, res, next) => {
    const originalJson = res.json.bind(res);
    res.json = (body: any) => {
        if (body && typeof body === 'object') {
            if (typeof body.error === 'string') {
                body.error = sanitizeBackendError(body.error);
            }
            if (body.success === false && typeof body.message === 'string') {
                body.message = sanitizeBackendError(body.message);
            }
        }
        return originalJson(body);
    };
    next();
});

// Servir archivos estáticos
app.use('/uploads', (req, res, next) => {
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Cross-Origin-Resource-Policy', 'cross-origin');
    res.header('Cross-Origin-Embedder-Policy', 'unsafe-none');
    next();
}, express.static('uploads'));

// Servir vista en línea del PORTAL JURÍDICO
const juridicoDistPath = path.join(__dirname, '../../juridico/front/dist');
if (fs.existsSync(juridicoDistPath)) {
    app.use('/juridico', express.static(juridicoDistPath));
    app.get(/^\/juridico(\/.*)?$/, (req, res) => {
        res.sendFile(path.join(juridicoDistPath, 'index.html'));
    });
}

// ============================================
// RUTAS DE API
// ============================================
app.use('/api/auth', authRoutes);
app.use('/api/agencias', agenciasRoutes);
app.use('/api/tickets', ticketsRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/areas', areasRoutes);
app.use('/api/notificaciones', notificacionesRoutes);
app.use('/api/manuales', manualesRoutes);

// Health Check
app.get('/api/health', (req, res) => {
    res.json({
        status: 'OK',
        message: '🚀 Helpdesk API funcionando',
        timestamp: new Date().toISOString()
    });
});

// Prueba de base de datos
app.get('/api/db-test', async (req, res) => {
    try {
        const connected = await testConnection();
        res.json({
            success: connected,
            message: connected ? '✅ Conexión exitosa' : '❌ Error de conexión'
        });
    } catch (error: any) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

// ============================================
// MIGRACIONES DE BASE DE DATOS
// ============================================
const runMigrations = async () => {
    try {
        const pool = await getConnection();
        console.log('🔄 Ejecutando migraciones de base de datos...');
        
        // 1. Agregar columna numero_secuencial si no existe
        await pool.request().query(`
            IF NOT EXISTS (
                SELECT * FROM sys.columns 
                WHERE object_id = OBJECT_ID('tbl_tickets') AND name = 'numero_secuencial'
            )
            BEGIN
                ALTER TABLE tbl_tickets ADD numero_secuencial INT NULL;
            END
        `);

        // 2. Numerar tickets existentes que tengan numero_secuencial NULL
        await pool.request().query(`
            WITH CTE AS (
                SELECT 
                    id, 
                    numero_secuencial, 
                    ROW_NUMBER() OVER (PARTITION BY agencia_id ORDER BY fecha_creacion ASC) as RowNum
                FROM tbl_tickets
            )
            UPDATE CTE 
            SET numero_secuencial = RowNum
            WHERE numero_secuencial IS NULL;
        `);
        
        // 3. Agregar columna agencia_visualizacion en tbl_usuarios si no existe
        await pool.request().query(`
            IF NOT EXISTS (
                SELECT * FROM sys.columns 
                WHERE object_id = OBJECT_ID('tbl_usuarios') AND name = 'agencia_visualizacion'
            )
            BEGIN
                ALTER TABLE tbl_usuarios ADD agencia_visualizacion NVARCHAR(150) NULL;
            END
        `);

        console.log('✅ Migraciones de base de datos completadas con éxito');
    } catch (error) {
        console.error('❌ Error ejecutando migraciones:', error);
    }
};

// ============================================
// INICIAR SERVIDOR (SOPORTE HTTPS / HTTP)
// ============================================
let server: any = app;
let isHttps = false;

try {
    const keyPath = path.join(__dirname, '../ssl/key.pem');
    const certPath = path.join(__dirname, '../ssl/cert.pem');
    
    if (fs.existsSync(keyPath) && fs.existsSync(certPath)) {
        const sslOptions = {
            key: fs.readFileSync(keyPath),
            cert: fs.readFileSync(certPath)
        };
        server = https.createServer(sslOptions, app);
        isHttps = true;
    }
} catch (error) {
    console.warn('⚠️ Error al cargar certificados SSL. Iniciando en modo HTTP normal.', error);
}

server.listen(PORT, '0.0.0.0', async () => {
    const protocol = isHttps ? 'https' : 'http';
    console.log('=================================');
    console.log(`🚀 HELPDESK PORTAL API (${protocol.toUpperCase()})`);
    console.log('=================================');
    console.log(`📡 Local: ${protocol}://localhost:${PORT}`);
    console.log(`🌐 Red: ${protocol}://${PUBLIC_IP}:${PORT}`);
    console.log(`🌍 Internet: ${protocol}://${PUBLIC_IP}:${PORT}`);
    console.log('=================================');
    console.log(`📦 Entorno: ${process.env.NODE_ENV}`);
    console.log('=================================');
    
    await runMigrations();
    await testConnection();
});