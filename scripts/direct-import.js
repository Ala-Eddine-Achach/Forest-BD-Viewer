
const fs = require('fs');
const { Client } = require('pg');

// Database connection
const client = new Client({
    connectionString: "postgresql://postgres:postgres@localhost:15432/forest_viewer"
});

async function importData() {
    try {
        console.log('Reading GeoJSON file...');
        const data = JSON.parse(fs.readFileSync('./data/masque-foret1.geojson', 'utf8'));

        await client.connect();
        console.log('Connected to database.');

        // Clear existing sample data to make room for real data
        await client.query('DELETE FROM forest_data WHERE species != "Chêne" OR TRUE'); // Careful: clearing all for fresh start

        console.log(`Starting import of ${data.features.length} features...`);

        for (const feature of data.features) {
            const geom = JSON.stringify(feature.geometry);
            const props = feature.properties;
            const nature = props.NATURE || 'Forêt';
            const usage = props.USAGE || 'N/A';

            const query = {
                text: `INSERT INTO forest_data (geometry, species, surface_area, age_class, density) 
               VALUES (ST_SetSRID(ST_GeomFromGeoJSON($1), 4326), $2, 0, $3, 'N/A')`,
                values: [geom, nature, usage]
            };

            await client.query(query);
        }

        // Update surface area using PostGIS
        console.log('Calculating surface areas...');
        await client.query('UPDATE forest_data SET surface_area = ST_Area(geometry::geography) / 10000'); // in Hectares

        console.log('Import successful! 🌲');
    } catch (err) {
        console.error('Import failed:', err);
    } finally {
        await client.end();
    }
}

importData();
