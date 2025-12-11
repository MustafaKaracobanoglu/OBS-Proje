// Rastgele bir anahtar 
const SALT = "gizli_anahtar_v1_";

export const encodeId = (id) => {
    if (!id) return null;
    try {
        // ID'yi String'e çevir, 
        const text = `${SALT}${id}`;
        return btoa(text); 
    } catch (e) {
        console.error("Şifreleme Hatası:", e);
        return null;
    }
};

export const decodeId = (hash) => {
    if (!hash) return null;
    try {
        // Base64'ü çöz
        const decoded = atob(hash);
        
        // Eğer bizim tuzumuzla (SALT) başlıyorsa geçerlidir
        if (decoded.startsWith(SALT)) {
            return decoded.replace(SALT, ""); // Tuzu sil, ID kalsın
        }
        return null; // Tuz yoksa sahte linktir
    } catch (e) {
        console.error("Çözme Hatası:", e);
        return null;
    }
};