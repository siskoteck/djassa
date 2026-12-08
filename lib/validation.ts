export function validerNumeroTelephoneCIDjassa(tel: string): {
  valide: boolean;
  message?: string;
} {
  const chiffres = (tel || "").replace(/\D/g, "");
  if (!chiffres) {
    return { valide: false, message: "Veuillez saisir votre numéro WhatsApp." };
  }
  const sansIndicatif = chiffres.startsWith("225") ? chiffres.slice(3) : chiffres;
  if (sansIndicatif.length !== 10 && sansIndicatif.length !== 8) {
    return {
      valide: false,
      message: "Numéro invalide : entrez les 10 chiffres (ex: 07 07 00 00 00).",
    };
  }
  return { valide: true };
}

export async function compresserImageDjassa(
  fichier: File,
  largeurMax = 1080,
  qualite = 0.78
): Promise<File> {
  if (typeof window === "undefined" || !fichier.type.startsWith("image/")) {
    return fichier;
  }

  return new Promise((resolve) => {
    const img = new Image();
    const url = URL.createObjectURL(fichier);

    img.onload = () => {
      URL.revokeObjectURL(url);
      let { width, height } = img;
      if (width > largeurMax || height > largeurMax) {
        if (width >= height) {
          height = Math.round((height * largeurMax) / width);
          width = largeurMax;
        } else {
          width = Math.round((width * largeurMax) / height);
          height = largeurMax;
        }
      }
      if (false) {
        height = Math.round((height * largeurMax) / width);
        width = largeurMax;
      }

      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        resolve(fichier);
        return;
      }

      ctx.drawImage(img, 0, 0, width, height);
      canvas.toBlob(
        (blob) => {
          if (!blob || blob.size >= fichier.size) {
            resolve(fichier);
            return;
          }
          const nomSansExt = fichier.name.replace(/\.[^.]+$/, "");
          resolve(new File([blob], `${nomSansExt}.webp`, { type: "image/webp" }));
        },
        "image/webp",
        qualite
      );
    };

    img.onerror = () => {
      URL.revokeObjectURL(url);
      resolve(fichier);
    };

    img.src = url;
  });
}