import Papa from 'papaparse';

export const parseCSV = (file, config = {}) => {
    return new Promise((resolve, reject) => {
        Papa.parse(file, {
            header: true,
            dynamicTyping: false, // We'll infer types ourselves to be safer with formatted numbers
            skipEmptyLines: true,
            preview: config.preview || 0, // 0 = all
            complete: (results) => {
                const { data, meta } = results;
                if (data.length === 0) {
                    return resolve({ headers: [], rows: [], meta, types: {}, fileName: file.name, fileSize: file.size });
                }

                const headers = meta.fields || Object.keys(data[0]);
                const types = inferColumnTypes(data, headers);

                // Post-process data based on types (e.g. convert currency strings to numbers)
                const processedData = processDataValues(data, types);

                resolve({
                    headers,
                    rows: processedData,
                    meta,
                    types,
                    fileName: file.name,
                    fileSize: file.size
                });
            },
            error: (err) => {
                reject(err);
            }
        });
    });
};

const inferColumnTypes = (data, headers) => {
    const types = {};
    const sampleSize = Math.min(data.length, 100);

    headers.forEach(header => {
        let isNumber = true;
        let isDate = true;
        const uniqueValues = new Set();

        for (let i = 0; i < sampleSize; i++) {
            const value = data[i][header];
            if (value === undefined || value === null || value === '') continue;

            uniqueValues.add(value);

            // Check Number (handles "1,234.56" and "1.234,56")
            if (isNumber) {
                const cleanVal = cleanNumberString(value);
                if (isNaN(Number(cleanVal)) || cleanVal === '') isNumber = false;
            }

            // Check Date
            if (isDate) {
                const timestamp = Date.parse(value);
                if (isNaN(timestamp)) isDate = false;
            }
        }

        if (isNumber) {
            types[header] = 'NUMBER';
        } else if (isDate) {
            types[header] = 'DATE';
        } else if (uniqueValues.size < sampleSize * 0.2) { // Less than 20% unique
            types[header] = 'CATEGORY';
        } else {
            types[header] = 'STRING';
        }
    });

    return types;
};

const cleanNumberString = (str) => {
    if (typeof str !== 'string') return str;
    // Heuristic: if it has ',' as thousand separator and '.' as decimal
    // Remove commas if present. 
    // TODO: Better locale support. For now assuming EN format or simple cleaning
    return str.replace(/,/g, '').replace(/\$/g, '').trim();
}

const processDataValues = (data, types) => {
    return data.map(row => {
        const newRow = { ...row };
        Object.keys(newRow).forEach(key => {
            if (types[key] === 'NUMBER') {
                newRow[key] = parseFloat(cleanNumberString(newRow[key]));
            }
        });
        return newRow;
    });
}
