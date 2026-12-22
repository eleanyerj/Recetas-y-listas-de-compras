export interface RegistroCsv {
  id: string;
  nombre: string;
  categoria: string;
  cantidad: string;
}

// Convierte un arreglo de objetos a un string en formato CSV
export function exportarACsv(registros: RegistroCsv[]): string {
  const encabezados = ['id', 'nombre', 'categoria', 'cantidad'];
  const filas = [encabezados.join(',')];

  for (const item of registros) {
    const fila = [
      escaparCampoCsv(item.id),
      escaparCampoCsv(item.nombre),
      escaparCampoCsv(item.categoria),
      escaparCampoCsv(item.cantidad),
    ];
    filas.push(fila.join(','));
  }

  return filas.join('\n');
}

// Lee un texto CSV y lo convierte de vuelta en un arreglo de objetos
export function importarDesdeCsv(contenidoCsv: string): RegistroCsv[] {
  const lineas = contenidoCsv
    .split(/\r?\n/)
    .map((linea) => linea.trim())
    .filter((linea) => linea.length > 0);

  // Si solo hay encabezados o está vacío, devolvemos arreglo vacío
  if (lineas.length <= 1) return [];

  const resultados: RegistroCsv[] = [];

  // Empezamos en i = 1 para saltar la fila 0 de encabezados
  for (let i = 1; i < lineas.length; i++) {
    const columnas = parsearFilaCsv(lineas[i]);
    if (columnas.length >= 4) {
      resultados.push({
        id: columnas[0],
        nombre: columnas[1],
        categoria: columnas[2],
        cantidad: columnas[3],
      });
    }
  }

  return resultados;
}

// Protege valores que contengan comas internas rodeándolos con comillas dobles
function escaparCampoCsv(valor: string): string {
  const texto = String(valor ?? '');
  if (texto.includes(',') || texto.includes('"') || texto.includes('\n')) {
    return `"${texto.replace(/"/g, '""')}"`;
  }
  return texto;
}

// Separa una línea CSV respetando comas que estén dentro de comillas
function parsearFilaCsv(linea: string): string[] {
  const columnas: string[] = [];
  let actual = '';
  let dentroDeComillas = false;

  for (let i = 0; i < linea.length; i++) {
    const char = linea[i];
    if (char === '"') {
      dentroDeComillas = !dentroDeComillas;
    } else if (char === ',' && !dentroDeComillas) {
      columnas.push(actual.trim());
      actual = '';
    } else {
      actual += char;
    }
  }
  columnas.push(actual.trim());
  return columnas;
}