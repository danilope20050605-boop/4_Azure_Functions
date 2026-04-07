const { app } = require('@azure/functions');
const admin = require('firebase-admin');
const serviceAccount = require("../../serviceAccountKey.json"); // RUTA CORREGIDA

if (!admin.apps.length) {
    admin.initializeApp({
        credential: admin.credential.cert(serviceAccount)
    });
}
const db = admin.firestore();

// 1. Obtener todos los Cines (sp_getCines)
app.http('getCines', {
    methods: ['GET'],
    authLevel: 'anonymous',
    handler: async (request, context) => {
        const snapshot = await db.collection('cines').get();
        const cines = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        return { body: JSON.stringify(cines), headers: { 'Content-Type': 'application/json' } };
    }
});

// 2. Obtener Cine por ID (sp_getCine)
app.http('getCineById', {
    methods: ['GET'],
    authLevel: 'anonymous',
    handler: async (request, context) => {
        const idParam = request.query.get('id');
        if (!idParam) return { status: 400, body: "Falta el ID del cine agregar en el link ejem: ?id=1" };

        // Buscamos como texto (sin Number) porque en Firebase sale entre comillas
        const snapshot = await db.collection('cines')
                                 .where('id', '==', idParam)
                                 .get();

        if (snapshot.empty) return { status: 404, body: "Cine no encontrado" };

        const data = snapshot.docs[0].data();
        return { body: JSON.stringify(data), headers: { 'Content-Type': 'application/json' } };
    }
});

// 3. Obtener Películas (sp_getPeliculas)
app.http('getPeliculas', {
    methods: ['GET'],
    authLevel: 'anonymous',
    handler: async (request, context) => {
        const snapshot = await db.collection('peliculas').get();
        const peliculas = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        return { body: JSON.stringify(peliculas), headers: { 'Content-Type': 'application/json' } };
    }
});

// 4. Obtener Película por ID (sp_getPelicula)
app.http('getPeliculaById', {
    methods: ['GET'],
    authLevel: 'anonymous',
    handler: async (request, context) => {
        const idParam = request.query.get('id');
        if (!idParam) return { status: 400, body: "Falta el ID de la película en el link ejem: ?id=1" };

        const snapshot = await db.collection('peliculas')
                                 .where('id', '==', idParam)
                                 .get();

        if (snapshot.empty) return { status: 404, body: "Pelicula no encontrada" };

        const data = snapshot.docs[0].data();
        return { body: JSON.stringify(data), headers: { 'Content-Type': 'application/json' } };
    }
});