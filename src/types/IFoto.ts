export type IFoto = {
  id: string;
  perfil_id: string;
  ruta: string;
  descripcion: string | null;
  url: string; // link firmado y temporal al archivo en Storage
};
