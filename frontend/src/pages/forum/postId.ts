/** El tema que pide la dirección. Si no es un número, 0: ninguno lo tiene y la API responde que no existe. */
export const postId = (param?: string) => Number.parseInt(param ?? '') || 0;
