// The clay box for Clay Banners.
export const CLAYS = { gold: 0xe9b032, orange: 0xe5752a, red: 0xc0282d, rose: 0xe58a9b, wine: 0x7a1f35, purple: 0x74418f, blue: 0x2456b4, sky: 0x77b4da, teal: 0x23878a, green: 0x4c8a3c, leaf: 0x86a83c, pine: 0x24563f,
  white: 0xf4eee1, bone: 0xe9d8b2, paper: 0xf0e2bf, steel: 0x9fabb5, iron: 0x5c6672, slate: 0x444d5c, ink: 0x25222a, stone: 0x9c978c, wood: 0xa56f42, bark: 0x6d452e, tan: 0xcb935a, skin: 0xdca27c, fur: 0x8a5735, grey: 0x7d7f86, copper: 0xb9673f };
/** Shine and surface for each clay. */
export const finish = (c) => (/gold|steel|iron|copper/.test(c) ? { shine: 0.9, wax: 0.6 } : /paper|stone|white|fur|grey/.test(c) ? { shine: 0.12, wax: 0.5 } : { shine: 0.45, wax: 1 });
