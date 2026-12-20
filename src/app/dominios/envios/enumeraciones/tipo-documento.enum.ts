/** Tipos de documento admitidos por la API. */
export const tiposDocumento = ['CC', 'CE', 'NIT', 'Pasaporte'] as const;

/** Uno de los tipos de documento admitidos. */
export type TipoDocumento = (typeof tiposDocumento)[number];
