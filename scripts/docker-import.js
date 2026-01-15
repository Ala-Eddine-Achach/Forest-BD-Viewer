
const fs = require('fs');
const { Client } = require('pg');

const client = new Client({
    connectionString: process.env.DATABASE_URL || "postgresql://postgres:postgres@postgres:5432/forest_viewer"
});

async function importData() {
    try {
        console.log('Reading GeoJSON file inside container...');
        const data = JSON.parse(fs.readFileSync('/app/masque-foret1.geojson', 'utf8'));

        await client.connect();
        console.log('Connected to Postgres.');

        await client.query('DELETE FROM forest_data WHERE TRUE');
        console.log(`Importing ${data.features.length} polygons into Forest Data...`);

        for (const feature of data.features) {
            if (!feature.geometry) continue;

            const geom = JSON.stringify(feature.geometry);
            const props = feature.properties;
            const nature = props.NATURE || 'Forêt';
            const usage = props.USAGE || 'Mask';

            const query = {
                text: `INSERT INTO forest_data (geometry, species, surface_area, age_class, density) 
               VALUES (ST_Multi(ST_SetSRID(ST_GeomFromGeoJSON($1), 4326)), $2, 0, $3, 'High')`,
                values: [geom, nature, usage]
            };

            await client.query(query);
        }

        console.log('Calculating accurate surface areas in Hectares...');
        await client.query('UPDATE forest_data SET surface_area = ST_Area(geometry::geography) / 10000');

        console.log('Successfully loaded Department 92 forest data! 🌲 ✅');
    } catch (err) {
        console.error('❌ Import failed:', err.message);
    } finally {
        await client.end();
    }
}

importData();
