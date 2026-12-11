import { supabase } from './supabase';
import type { IFoto } from '../types/IFoto';

const BUCKET = 'fotos';
const LADO_MAXIMO = 1600; // px: suficiente para la pantalla y liviano para subir
const ROTACION_MAXIMA = 4; // grados, hacia cada lado
const DURACION_URL = 60 * 60; // segundos que vale cada link firmado

// Rotación "aleatoria" pero estable: sale del id, así cada foto
// queda siempre igual de torcida aunque se recargue la página.
export function rotacionDesdeId(id: string) {
  let hash = 0;
  for (const caracter of id) hash = (hash * 31 + caracter.charCodeAt(0)) | 0;
  const t = (Math.abs(hash) % 1000) / 999; // 0..1
  return (t * 2 - 1) * ROTACION_MAXIMA;
}

// Achica la foto antes de subirla. Si el navegador no puede leerla
// (por ejemplo HEIC fuera de Safari) se sube el archivo original.
async function reducirImagen(archivo: File): Promise<{ blob: Blob; extension: string }> {
  try {
    const bitmap = await createImageBitmap(archivo, { imageOrientation: 'from-image' });
    const escala = Math.min(1, LADO_MAXIMO / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(bitmap.width * escala);
    canvas.height = Math.round(bitmap.height * escala);
    canvas.getContext('2d')?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();

    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.85));
    if (blob) return { blob, extension: 'jpg' };
  } catch {
    // seguimos con el original
  }
  const extension = archivo.name.split('.').pop()?.toLowerCase() || 'jpg';
  return { blob: archivo, extension };
}

export async function subirFoto(perfilId: string, archivo: File) {
  const { blob, extension } = await reducirImagen(archivo);
  // crypto.randomUUID no existe fuera de https (p. ej. probando desde el celular por IP)
  const nombre = `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  const ruta = `${perfilId}/${nombre}.${extension}`;

  const { error: errorSubida } = await supabase.storage
    .from(BUCKET)
    .upload(ruta, blob, { contentType: blob.type || undefined });
  if (errorSubida) throw errorSubida;

  const { error: errorFila } = await supabase.from('fotos').insert({ ruta });
  if (errorFila) {
    // Sin fila el archivo quedaría huérfano en el bucket
    await supabase.storage.from(BUCKET).remove([ruta]);
    throw errorFila;
  }
}

// Las fotos en el orden en que se subieron, con un link temporal para mostrarlas
// (el bucket es privado).
export async function cargarFotos(): Promise<IFoto[]> {
  const { data, error } = await supabase
    .from('fotos')
    .select('id, perfil_id, ruta, descripcion')
    .order('created_at', { ascending: true });
  if (error) throw error;
  if (data.length === 0) return [];

  const { data: firmadas, error: errorFirmas } = await supabase.storage
    .from(BUCKET)
    .createSignedUrls(data.map((foto) => foto.ruta), DURACION_URL);
  if (errorFirmas) throw errorFirmas;

  const urls = new Map(firmadas.map((firmada) => [firmada.path, firmada.signedUrl]));

  return data
    .map((foto) => ({ ...foto, url: urls.get(foto.ruta) ?? '' }))
    .filter((foto) => foto.url);
}

// Borra la fila y después el archivo. Si el archivo no se pudiera borrar,
// la foto igual desaparece de la pizarra (queda solo un archivo suelto en el bucket).
export async function eliminarFoto(foto: Pick<IFoto, 'id' | 'ruta'>) {
  // .select() devuelve lo borrado: si la política no lo permite, no hay error pero viene vacío
  const { data, error } = await supabase.from('fotos').delete().eq('id', foto.id).select('id');
  if (error) throw error;
  if (data.length === 0) throw new Error('No se encontró la foto o no es tuya.');

  const { error: errorArchivo } = await supabase.storage.from(BUCKET).remove([foto.ruta]);
  if (errorArchivo) console.error('La foto se borró, pero el archivo quedó en Storage:', errorArchivo);
}
